import type { ObjectId } from "mongodb";
import { inTransaction } from "../../config/mongo.js";
import { stripe } from "../../config/stripe.js";
import { HttpError } from "../../middleware/errors.js";
import { pageMeta, type Page } from "../../middleware/pagination.js";
import { listings } from "../listings/listings.model.js";
import { notify } from "../notifications/notifications.service.js";
import { orders } from "../orders/orders.model.js";
import { payments, type Payment } from "./payments.model.js";

// The refund that Stripe already accepted for a payment, if there is one.
async function findRefund(paymentIntent: string) {
  const { data } = await stripe.refunds.list({ payment_intent: paymentIntent });
  return data.find((refund) => refund.status !== "failed" && refund.status !== "canceled");
}

// Gives the whole amount back, at most once, and returns the id of the refund.
export async function refundAtStripe(paymentIntent: string, idempotencyKey: string) {
  const existing = await findRefund(paymentIntent);
  if (existing) return existing.id;
  try {
    return (await stripe.refunds.create({ payment_intent: paymentIntent }, { idempotencyKey })).id;
  } catch (err) {
    // The callback and the webhook can run at the same moment; then the other one has just refunded it.
    const other = await findRefund(paymentIntent);
    if (other) return other.id;
    throw err;
  }
}

export const refundFailed = () =>
  new HttpError(409, "ERR_PAY_REFUND_FAILED", "Stripe did not refund the payment. You can try again.");

// Refunds a payment and saves the result. A failure is saved in refundError, where the admin sees it
// and can try again (BR-PAY-16). Returns whether the money went back.
export async function refundPayment({ _id, orderId }: Payment) {
  const payment = await payments.findOneAndUpdate(
    { _id },
    { $inc: { refundAttempts: 1 } },
    { returnDocument: "after" },
  );
  let refundId: string;
  try {
    refundId = await refundAtStripe(
      payment!.gatewayResponse.paymentIntentId!,
      `refund-${_id}-${payment!.refundAttempts}`,
    );
  } catch (err) {
    console.error("Refund failed", String(_id), err);
    const refundError = err instanceof Error ? err.message : "Unknown error";
    await payments.updateOne({ _id, status: { $in: ["pending", "paid"] } }, { $set: { refundError } });
    if (payment!.refundReason !== "duplicate_payment") {
      await orders.updateOne(
        { _id: orderId, paymentStatus: "paid", "refundRequest.status": "approved" },
        { $set: { "refundRequest.refundError": refundError } },
      );
    }
    return false;
  }
  await completeRefund(payment!, refundId);
  return true;
}

// Saves a refund that Stripe has accepted. Safe to call twice: only the first call finds an open payment.
async function completeRefund(payment: Payment, stripeRefundId: string) {
  const now = new Date();
  await inTransaction(async (session) => {
    const { matchedCount } = await payments.updateOne(
      { _id: payment._id, status: { $in: ["pending", "paid"] } },
      { $set: { status: "refunded", stripeRefundId, refundError: null } },
      { session },
    );
    if (!matchedCount) return;

    const order = (await orders.findOne({ _id: payment.orderId }, { session }))!;
    await notify(
      {
        userId: order.buyerId,
        type: "order_status",
        title: "Payment refunded",
        message: `Your payment for "${order.snapshot.title}" was refunded.`,
        relatedId: order._id,
      },
      session,
    );
    // The order itself was paid by another payment, so it continues.
    if (payment.refundReason === "duplicate_payment" || order.status === "refunded") return;

    if (order.status === "cancelled") {
      await orders.updateOne(
        { _id: order._id },
        { $set: { paymentStatus: "refunded", updatedAt: now } },
        { session },
      );
      return;
    }
    // A request that is still open is granted when an admin refunds in Stripe's own dashboard (Q-110).
    const request = order.refundRequest && {
      "refundRequest.refundError": null,
      ...(order.refundRequest.status === "pending" && {
        "refundRequest.status": "approved" as const,
        "refundRequest.decidedAt": now,
      }),
    };
    await orders.updateOne(
      { _id: order._id },
      {
        $set: { status: "refunded", paymentStatus: "refunded", updatedAt: now, ...request },
        $push: {
          timeline: { status: "refunded", at: now, byRole: "system", byUserId: null, note: "Payment refunded" },
        },
      },
      { session },
    );
    // Only an item that was never shipped can be sold again (BR-PAY-09).
    if (order.status === "confirmed") {
      await listings.updateOne(
        { _id: order.listingId, status: "sold" },
        { $set: { status: "approved", updatedAt: now } },
        { session },
      );
    }
  });
}

// Refunds that did not work, newest first (BR-PAY-16). The error of an approved request is always saved
// on its payment too, so the payments are the whole list.
export async function listFailedRefunds({ page, limit }: Page) {
  const filter = { refundError: { $type: "string" as const } };
  const [data, total] = await Promise.all([
    payments
      .aggregate([
        { $match: filter },
        { $sort: { createdAt: -1 } },
        { $skip: (page - 1) * limit },
        { $limit: limit },
        { $lookup: { from: "orders", localField: "orderId", foreignField: "_id", as: "order" } },
        {
          $project: {
            _id: 0,
            paymentId: "$_id",
            orderId: 1,
            amount: 1,
            refundError: 1,
            refundReason: 1,
            createdAt: 1,
            source: {
              $switch: {
                branches: [
                  { case: { $eq: ["$refundReason", "duplicate_payment"] }, then: "duplicate-payment" },
                  { case: { $in: ["approved", "$order.refundRequest.status"] }, then: "refund-request" },
                ],
                default: "auto-refund",
              },
            },
          },
        },
      ])
      .toArray(),
    payments.countDocuments(filter),
  ]);
  return { data, meta: pageMeta({ page, limit }, total) };
}

// An admin tries one refund of that list again.
export async function retryRefund(_id: ObjectId) {
  const payment = await payments.findOne({ _id, refundError: { $type: "string" } });
  if (!payment) throw new HttpError(404, "ERR_NOT_FOUND", "This refund does not need attention.");
  if (!(await refundPayment(payment))) throw refundFailed();
  return { status: "refunded" };
}

// Webhook safety net: Stripe refunded a payment, but our own answer to that may have been lost.
export async function handleRefundedCharge(paymentIntent: string) {
  const payment = await payments.findOne({ "gatewayResponse.paymentIntentId": paymentIntent });
  const refund = payment && (await findRefund(paymentIntent));
  if (refund) await completeRefund(payment, refund.id);
}
