import { MongoServerError, ObjectId } from "mongodb";
import { env } from "../../config/env.js";
import { inTransaction } from "../../config/mongo.js";
import { stripe } from "../../config/stripe.js";
import { HttpError } from "../../middleware/errors.js";
import { listings, type Listing } from "../listings/listings.model.js";
import { confirmSession } from "../payments/confirm.service.js";
import { toMinorUnits } from "../payments/money.js";
import { payments } from "../payments/payments.model.js";
import { users, type User } from "../users/users.model.js";
import { cancelOrder, closeSession, failPayment, free, type Actor } from "./cancel.service.js";
import { orders, type Order } from "./orders.model.js";
import { getBlockedUntil } from "./payment-block.js";
import type { CheckoutInput } from "./orders.validation.js";

type Delivery = Omit<CheckoutInput, "listingId">;

// Stripe keeps a payment page open for at least 30 minutes. An item is not held that long: after this time
// the next buyer may have it, and the page is closed first (Q-108).
const RESERVE_MS = 10 * 60_000;

const reserved = () =>
  new HttpError(409, "ERR_LISTING_RESERVED", "Another buyer is ordering this listing right now.");
export const busy = () =>
  new HttpError(409, "ERR_ORDER_NOT_PURCHASABLE", "Your order is being prepared. Try again in a moment.");

// Reserves the listing, creates the order and opens the Stripe payment page for it. Every step is
// explained in docs/api/payment-flow.md, section 1.
export async function checkout(buyer: User, { listingId, ...delivery }: CheckoutInput) {
  await refuseBlocked(buyer._id, listingId);
  await cancelAbandoned(listingId);
  const open = await orders.findOne({ listingId, status: "pending" });
  if (open?.buyerId.equals(buyer._id)) return resume(open, delivery);

  const { listing, expiresAt } = await reserve(listingId, buyer._id);
  const order = await createOrder(buyer, listing, delivery, expiresAt);
  try {
    return { isNew: true, ...(await openSession(order, buyer.email, expiresAt)) };
  } catch (err) {
    await cancelOrder(order, "Payment could not be started");
    throw err;
  }
}

async function refuseBlocked(buyerId: ObjectId, listingId: ObjectId) {
  const blockedUntil = await getBlockedUntil(buyerId, listingId);
  if (!blockedUntil) return;
  const minutes = Math.ceil((blockedUntil.getTime() - Date.now()) / 60_000);
  const message = `You cancelled the payment for this item 3 times. You can order it again in ${minutes} min.`;
  throw new HttpError(429, "ERR_CHECKOUT_BLOCKED", message);
}

// Gives the buyer a new payment page for an unpaid order, and closes the old one. The item is not
// reserved any longer than before (docs/api/payment-flow.md, section 4).
export async function retryPayment(buyer: User, orderId: ObjectId) {
  let order = await findUnpaid(orderId, buyer);
  if (order.expiresAt < new Date()) {
    await cancelStale(order);
    order = await findUnpaid(orderId, buyer); // answers that it is cancelled, or paid after all
  }
  await refuseBlocked(buyer._id, order.listingId);
  const { checkoutUrl, expiresAt } = await openSession(order, buyer.email, order.expiresAt);
  return { checkoutUrl, expiresAt };
}

// The buyer's own order, as long as it can still be paid or cancelled.
export async function findUnpaid(_id: ObjectId, buyer: User) {
  const order = await orders.findOne({ _id, buyerId: buyer._id });
  if (!order) throw new HttpError(404, "ERR_NOT_FOUND", "This order does not exist.");
  if (order.status === "pending") return order;
  if (order.paymentStatus === "paid") throw new HttpError(409, "ERR_ORDER_PAID", "This order is already paid.");
  throw new HttpError(409, "ERR_INVALID_STATUS", `This order is ${order.status}.`);
}

async function createOrder(buyer: User, listing: Listing, delivery: Delivery, expiresAt: Date) {
  const now = new Date();
  const listingId = listing._id;
  try {
    const seller = await users.findOne({ _id: listing.sellerId });
    const order: Order = {
      _id: new ObjectId(),
      buyerId: buyer._id,
      sellerId: listing.sellerId,
      listingId,
      amount: listing.price, // always from the database, never from the request
      currency: env.PAYMENT_CURRENCY,
      status: "pending",
      paymentStatus: "unpaid",
      ...delivery,
      snapshot: {
        title: listing.title,
        price: listing.price,
        image: listing.images[0]!,
        sellerName: seller!.name,
      },
      timeline: [{ status: "pending", at: now, byRole: "buyer", byUserId: buyer._id, note: "Order created" }],
      expiresAt,
      deliveredBy: null,
      deliveredAt: null,
      createdAt: now,
      updatedAt: now,
    };
    await orders.insertOne(order);
    return order;
  } catch (err) {
    // A unique index allows one pending order per listing. After a double click the other request
    // has it, and the reservation belongs to that order.
    if (err instanceof MongoServerError && err.code === 11000) throw busy();
    await listings.updateOne({ _id: listingId, reservedBy: buyer._id }, { $set: free });
    throw err;
  }
}

// Takes the listing for this buyer in one atomic step: when two buyers come at the same moment, only
// one update matches.
async function reserve(_id: ObjectId, buyerId: ObjectId) {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + RESERVE_MS);

  const listing = await listings.findOneAndUpdate(
    {
      _id,
      status: "approved",
      sellerIsBanned: false,
      deletedAt: null,
      sellerId: { $ne: buyerId },
      $or: [{ reservedBy: null }, { reservedUntil: { $lt: now } }, { reservedBy: buyerId }],
    },
    { $set: { reservedBy: buyerId, reservedUntil: expiresAt } },
    { returnDocument: "after" },
  );
  if (listing) return { listing, expiresAt };

  const current = await listings.findOne({ _id });
  if (current?.sellerId.equals(buyerId)) {
    throw new HttpError(409, "ERR_OWN_LISTING", "You cannot buy your own listing.");
  }
  if (current?.status === "approved" && !current.sellerIsBanned && !current.deletedAt) throw reserved();
  throw new HttpError(409, "ERR_LISTING_UNAVAILABLE", "This listing is no longer available.");
}

// The buyer comes back to an order that is not paid yet. It is never ordered twice (Q-75).
async function resume(order: Order, delivery: Delivery) {
  const session = order.sessionId ? await stripe.checkout.sessions.retrieve(order.sessionId) : null;
  if (session?.status === "complete") throw await alreadyPaid(session.id);

  const { matchedCount } = await orders.updateOne(
    { _id: order._id, status: "pending" },
    { $set: { ...delivery, isPaying: true, updatedAt: new Date() } },
  );
  if (!matchedCount) throw busy();
  if (session?.status === "open") {
    return { isNew: false, orderId: order._id, checkoutUrl: session.url, expiresAt: order.expiresAt };
  }

  // The payment page has expired, but the reservation has not: open a new page for the same order.
  const buyer = await users.findOne({ _id: order.buyerId });
  return { isNew: false, ...(await openSession(order, buyer!.email, order.expiresAt)) };
}

// Handles a payment that arrived in the meantime, and returns the error that tells the buyer about it.
async function alreadyPaid(sessionId: string) {
  const result = await confirmSession(sessionId);
  const message =
    result?.status === "confirmed"
      ? "You already paid for this item. Your order is confirmed."
      : "This order could not be completed, so your payment is refunded.";
  return new HttpError(409, "ERR_ORDER_PAID", message);
}

// Opens a Stripe payment page, saves it as the order's current one, and then closes the previous page.
async function openSession(order: Order, email: string, expiresAt: Date) {
  const session = await stripe.checkout.sessions
    .create({
      mode: "payment",
      allowed_payment_method_types: ["card"],
      client_reference_id: String(order._id),
      customer_email: email,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: order.currency,
            unit_amount: toMinorUnits(order.amount),
            product_data: { name: order.snapshot.title, images: [order.snapshot.image] },
          },
        },
      ],
      expires_at: Math.floor(Date.now() / 1000) + env.CHECKOUT_SESSION_TTL_MIN * 60,
      // Stripe puts the real session id in place of the text in braces.
      success_url: `${env.API_URL}/api/payments/callback?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${env.CLIENT_ORIGIN}/payment/cancel?orderId=${order._id}`,
    })
    .catch((err) => {
      console.error("Stripe session failed", err);
      throw new HttpError(503, "ERR_PAY_UNAVAILABLE", "The payment page could not be opened. Please try again.");
    });

  try {
    await inTransaction(async (dbSession) => {
      // Matches only while nobody else has opened a page for this order in the meantime.
      const { matchedCount } = await orders.updateOne(
        { _id: order._id, status: "pending", sessionId: order.sessionId ?? { $exists: false } },
        { $set: { sessionId: session.id, isPaying: true, expiresAt, updatedAt: new Date() } },
        { session: dbSession },
      );
      if (!matchedCount) throw busy();

      await payments.insertOne(
        {
          _id: new ObjectId(),
          orderId: order._id,
          transactionId: session.id,
          amount: order.amount,
          method: "stripe",
          status: "pending",
          gatewayResponse: { paymentIntentId: null },
          refundError: null,
          refundAttempts: 0,
          refundReason: null,
          stripeRefundId: null,
          createdAt: new Date(),
        },
        { session: dbSession },
      );
    });
  } catch (err) {
    // Nobody may pay on a page that we did not save.
    await stripe.checkout.sessions.expire(session.id).catch((e) => console.error("Stripe expire failed", e));
    throw err;
  }

  if (order.sessionId) {
    if ((await closeSession(order.sessionId)) === "complete") {
      // The buyer paid on the old page at this very moment. That payment counts, and the new page goes.
      // In this order, because closing the current page of an unpaid order would cancel the order.
      const paid = await alreadyPaid(order.sessionId);
      await closeSession(session.id);
      await failPayment(session.id);
      throw paid;
    }
    await failPayment(order.sessionId);
  }
  return { orderId: order._id, checkoutUrl: session.url, expiresAt };
}

// There is no timer: an order that was not paid in time is cancelled when the next buyer comes, or when
// the seller wants to change the listing (Q-39, Q-108).
export async function cancelAbandoned(listingId: ObjectId) {
  const order = await orders.findOne({ listingId, status: "pending", expiresAt: { $lt: new Date() } });
  if (order) await cancelStale(order);
}

// Closes the payment page first, so nobody can pay for an item that is free again.
export async function cancelStale(order: Order, note = "Not paid in time", by?: Actor) {
  // It was paid after all: then the order is confirmed, or refunded and cancelled.
  if (order.sessionId && (await closeSession(order.sessionId)) === "complete") {
    await confirmSession(order.sessionId);
  } else {
    await cancelOrder(order, note, by);
  }
}
