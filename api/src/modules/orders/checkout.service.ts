import { MongoServerError, ObjectId, type ClientSession } from "mongodb";
import { env } from "../../config/env.js";
import { inTransaction } from "../../config/mongo.js";
import { stripe } from "../../config/stripe.js";
import { HttpError } from "../../middleware/errors.js";
import { listings, type Listing } from "../listings/listings.model.js";
import { toMinorUnits } from "../payments/money.js";
import { payments } from "../payments/payments.model.js";
import { users, type User } from "../users/users.model.js";
import { orders, type Order } from "./orders.model.js";
import type { CheckoutInput } from "./orders.validation.js";

type Delivery = Omit<CheckoutInput, "listingId">;

const free = { reservedBy: null, reservedUntil: null };

const reserved = () =>
  new HttpError(409, "ERR_LISTING_RESERVED", "Another buyer is ordering this listing right now.");
const busy = () =>
  new HttpError(409, "ERR_ORDER_NOT_PURCHASABLE", "Your order is being prepared. Try again in a moment.");

// Reserves the listing, creates the order and opens the Stripe payment page for it. Every step is
// explained in docs/api/payment-flow.md, section 1.
export async function checkout(buyer: User, { listingId, ...delivery }: CheckoutInput) {
  const open = await orders.findOne({ listingId, status: "pending" });
  if (open && open.expiresAt < new Date()) await cancelStale(open);
  else if (open?.buyerId.equals(buyer._id)) return resume(open, delivery);

  const { listing, sessionExpiry, expiresAt } = await reserve(listingId, buyer._id);
  const order = await createOrder(buyer, listing, delivery, expiresAt);
  try {
    return { isNew: true, ...(await openSession(order, buyer.email, sessionExpiry, expiresAt)) };
  } catch (err) {
    await cancelOrder(order, "Payment could not be started");
    throw err;
  }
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
// one update matches. Also extends a reservation that the buyer already has.
async function reserve(_id: ObjectId, buyerId: ObjectId) {
  const now = new Date();
  const sessionExpiry = new Date(now.getTime() + env.CHECKOUT_SESSION_TTL_MIN * 60_000);
  // 5 minutes longer than the payment page, so a payment at the last second still counts.
  const expiresAt = new Date(sessionExpiry.getTime() + 5 * 60_000);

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
  if (listing) return { listing, sessionExpiry, expiresAt };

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
  if (session?.status === "complete") {
    throw new HttpError(409, "ERR_ORDER_NOT_PURCHASABLE", "You already paid. We are confirming your order.");
  }

  await orders.updateOne({ _id: order._id, status: "pending" }, { $set: { ...delivery, updatedAt: new Date() } });
  if (session?.status === "open") {
    return { isNew: false, orderId: order._id, checkoutUrl: session.url, expiresAt: order.expiresAt };
  }

  // The payment page has expired, but the reservation has not: open a new page for the same order.
  const { sessionExpiry, expiresAt } = await reserve(order.listingId, order.buyerId);
  const buyer = await users.findOne({ _id: order.buyerId });
  return { isNew: false, ...(await openSession(order, buyer!.email, sessionExpiry, expiresAt)) };
}

// Opens a Stripe payment page and saves it as the order's current one.
async function openSession(order: Order, email: string, sessionExpiry: Date, expiresAt: Date) {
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
      expires_at: Math.floor(sessionExpiry.getTime() / 1000),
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
        { $set: { sessionId: session.id, expiresAt, updatedAt: new Date() } },
        { session: dbSession },
      );
      if (!matchedCount) throw busy();

      if (order.sessionId) await failPayment(order.sessionId, dbSession);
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
  return { orderId: order._id, checkoutUrl: session.url, expiresAt };
}

// There is no timer: an abandoned order is cancelled when the next buyer comes (Q-39).
async function cancelStale(order: Order) {
  if (order.sessionId && (await closeSession(order.sessionId)) === "complete") throw reserved();
  await cancelOrder(order, "Not paid in time");
}

// Makes sure nobody can pay on this page any more. Returns "complete" when it was already paid.
async function closeSession(id: string) {
  const { sessions } = stripe.checkout;
  let session = await sessions.retrieve(id);
  // expire() fails when the buyer pays at this very moment, so then the new status is read.
  if (session.status === "open") session = await sessions.expire(id).catch(() => sessions.retrieve(id));
  return session.status;
}

// Cancels an unpaid order and frees its listing. Does nothing when the order has changed since it was read.
async function cancelOrder(order: Order, note: string) {
  const now = new Date();
  await inTransaction(async (dbSession) => {
    const { matchedCount } = await orders.updateOne(
      { _id: order._id, status: "pending", sessionId: order.sessionId ?? { $exists: false } },
      {
        $set: { status: "cancelled", updatedAt: now },
        $push: { timeline: { status: "cancelled", at: now, byRole: "system", byUserId: null, note } },
      },
      { session: dbSession },
    );
    if (!matchedCount) return;

    if (order.sessionId) await failPayment(order.sessionId, dbSession);
    await listings.updateOne(
      { _id: order.listingId, reservedBy: order.buyerId },
      { $set: free },
      { session: dbSession },
    );
  });
}

// Closes the payment attempt that belongs to a Stripe session.
function failPayment(transactionId: string, session: ClientSession) {
  return payments.updateOne({ transactionId, status: "pending" }, { $set: { status: "failed" } }, { session });
}
