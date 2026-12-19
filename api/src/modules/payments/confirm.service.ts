import { MongoServerError, type ObjectId } from "mongodb";
import type Stripe from "stripe";
import { env } from "../../config/env.js";
import { inTransaction } from "../../config/mongo.js";
import { stripe } from "../../config/stripe.js";
import { listings } from "../listings/listings.model.js";
import { notify } from "../notifications/notifications.service.js";
import { cancelOrder, failPayment, free } from "../orders/cancel.service.js";
import { orders, type Order } from "../orders/orders.model.js";
import { users } from "../users/users.model.js";
import { toMinorUnits } from "./money.js";
import { payments, type Payment } from "./payments.model.js";
import { refundAtStripe, refundPayment } from "./refund.service.js";

type Result = { status: "confirmed" | "refunded" | "pending"; orderId: ObjectId | null };

// Thrown inside the transaction to undo it when the buyer may not have this item any more.
const notPurchasable = new Error("not purchasable");

// The local and the live server share one Stripe test account, so each receives the events of both.
// The address that we gave Stripe shows which server opened the payment page (Q-106).
const isOurs = (session: Stripe.Checkout.Session) =>
  session.success_url?.startsWith(`${env.API_URL}/`) ?? false;

// Asks Stripe whether a payment page was paid and then confirms its order, or gives the money back. The
// callback and the webhook both use it and may run at the same moment; the order is confirmed only once.
// Every step is explained in docs/api/payment-flow.md, section 2. Returns null for a page that is not ours.
export async function confirmSession(sessionId: string): Promise<Result | null> {
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  if (!isOurs(session)) return null;

  const payment = await payments.findOne({ transactionId: session.id });
  const orderId = payment?.orderId ?? null;
  const intent = session.payment_intent;
  if (session.payment_status !== "paid" || !intent) return { status: "pending", orderId };
  const paymentIntentId = typeof intent === "string" ? intent : intent.id;

  // Money arrived on a page that we never saved or had already closed: it goes straight back.
  if (!payment || payment.status === "failed") {
    console.error("Paid session without an open payment, refunding", session.id);
    await refundAtStripe(paymentIntentId, `refund-${session.id}`);
    return { status: "refunded", orderId };
  }
  if (payment.status !== "pending") return { status: statusOf(payment), orderId };

  const order = (await orders.findOne({ _id: payment.orderId }))!;
  try {
    if (session.amount_total !== toMinorUnits(order.amount) || session.currency !== order.currency) {
      console.error("Paid amount does not match the order", session.id);
      throw notPurchasable;
    }
    await confirmOrder(order, payment, paymentIntentId);
  } catch (err) {
    const isDuplicate = err instanceof MongoServerError && err.code === 11000;
    if (err !== notPurchasable && !isDuplicate) throw err;

    const isRecorded = isDuplicate
      ? await recordDuplicate(payment, paymentIntentId)
      : await recordRefused(order, payment, paymentIntentId);
    if (isRecorded) await refundPayment(payment);
  }
  return { status: statusOf((await payments.findOne({ _id: payment._id }))!), orderId };
}

// A paid payment with a refundError belongs to a cancelled order whose refund has not worked yet.
function statusOf(payment: Payment): Result["status"] {
  if (payment.status === "refunded") return "refunded";
  return payment.status === "paid" && !payment.refundError ? "confirmed" : "pending";
}

// Payment paid, listing sold, order confirmed and both sides notified: all of it or nothing (Q-69).
async function confirmOrder(order: Order, payment: Payment, paymentIntentId: string) {
  const now = new Date();
  await inTransaction(async (session) => {
    // The database allows one paid payment per order, so a second one fails here with a duplicate key.
    const paid = await payments.updateOne(
      { _id: payment._id, status: "pending" },
      { $set: { status: "paid", "gatewayResponse.paymentIntentId": paymentIntentId } },
      { session },
    );
    if (!paid.matchedCount) return; // the other request has already handled it

    const buyer = await users.findOne({ _id: order.buyerId, isBanned: false }, { session });
    const sold = await listings.updateOne(
      { _id: order.listingId, status: "approved", reservedBy: order.buyerId, sellerIsBanned: false, deletedAt: null },
      { $set: { status: "sold", updatedAt: now, ...free } },
      { session },
    );
    const confirmed = await orders.updateOne(
      { _id: order._id, status: "pending" },
      {
        $set: { status: "confirmed", paymentStatus: "paid", updatedAt: now },
        $push: {
          timeline: { status: "confirmed", at: now, byRole: "system", byUserId: null, note: "Payment verified" },
        },
      },
      { session },
    );
    if (!buyer || !sold.matchedCount || !confirmed.matchedCount) throw notPurchasable;

    const { title } = order.snapshot;
    await notify(
      {
        userId: order.sellerId,
        type: "order_placed",
        title: "New order",
        message: `${order.buyerContact.name} bought "${title}".`,
        relatedId: order._id,
      },
      session,
    );
    await notify(
      {
        userId: order.buyerId,
        type: "payment_success",
        title: "Payment received",
        message: `Your order for "${title}" is confirmed.`,
        relatedId: order._id,
      },
      session,
    );
  });
}

// The money arrived, but the order cannot go on: cancels it before the refund. refundError is already
// filled, so the admin also sees the payment when the server stops before the refund is done.
// Returns false when the other request has already done this.
async function recordRefused(order: Order, payment: Payment, paymentIntentId: string) {
  const now = new Date();
  let isRecorded = false;
  await inTransaction(async (session) => {
    const { matchedCount } = await payments.updateOne(
      { _id: payment._id, status: "pending" },
      {
        $set: {
          status: "paid",
          "gatewayResponse.paymentIntentId": paymentIntentId,
          refundError: "The refund has not finished.",
        },
      },
      { session },
    );
    isRecorded = matchedCount > 0;
    if (!isRecorded) return;

    const note = "Paid, but the item was no longer available";
    const cancelled = await orders.updateOne(
      { _id: order._id, status: "pending" },
      {
        $set: { status: "cancelled", updatedAt: now },
        $push: { timeline: { status: "cancelled", at: now, byRole: "system", byUserId: null, note } },
      },
      { session },
    );
    // An order that was cancelled earlier has no reservation left; the buyer may have a newer one.
    if (cancelled.matchedCount) {
      await listings.updateOne(
        { _id: order.listingId, reservedBy: order.buyerId },
        { $set: free },
        { session },
      );
    }
    await orders.updateOne({ _id: order._id, status: "cancelled" }, { $set: { paymentStatus: "paid" } }, { session });
  });
  return isRecorded;
}

// The order was already paid by another payment. This one stays pending until its refund succeeds.
async function recordDuplicate(payment: Payment, paymentIntentId: string) {
  const { matchedCount } = await payments.updateOne(
    { _id: payment._id, status: "pending" },
    { $set: { refundReason: "duplicate_payment", "gatewayResponse.paymentIntentId": paymentIntentId } },
  );
  return matchedCount > 0;
}

// A payment page closed without a payment. The order is only cancelled when this was its current page,
// because a retry opens a newer one (Q-68).
export async function handleExpiredSession(sessionId: string) {
  const payment = await payments.findOne({ transactionId: sessionId });
  if (!payment) return;

  await failPayment(sessionId);
  const order = await orders.findOne({ _id: payment.orderId, sessionId });
  if (order) await cancelOrder(order, "Not paid in time");
}
