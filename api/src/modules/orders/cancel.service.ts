import type { ClientSession } from "mongodb";
import { inTransaction } from "../../config/mongo.js";
import { stripe } from "../../config/stripe.js";
import { HttpError } from "../../middleware/errors.js";
import { listings } from "../listings/listings.model.js";
import { payments } from "../payments/payments.model.js";
import { orders, type Order, type TimelineEntry } from "./orders.model.js";

export const free = { reservedBy: null, reservedUntil: null };

// Who cancelled an order. The default is nobody in person, for example when the time is up.
export type Actor = Pick<TimelineEntry, "byRole" | "byUserId">;
const system: Actor = { byRole: "system", byUserId: null };

// Makes sure nobody can pay on this page any more. Returns "complete" when it was already paid.
export async function closeSession(id: string) {
  const { sessions } = stripe.checkout;
  let session = await sessions.retrieve(id);
  // expire() fails when the buyer pays at this very moment, so then the new status is read.
  if (session.status === "open") session = await sessions.expire(id).catch(() => sessions.retrieve(id));
  // Still open means that Stripe failed. The item must not go to someone else while it can be paid.
  if (session.status === "open") throw new HttpError(503, "ERR_PAY_UNAVAILABLE", "Please try again in a moment.");
  return session.status;
}

// Cancels an unpaid order and frees its listing. Does nothing when the order has changed since it was read.
export async function cancelOrder(order: Order, note: string, by = system) {
  const now = new Date();
  await inTransaction(async (dbSession) => {
    const { matchedCount } = await orders.updateOne(
      { _id: order._id, status: "pending", sessionId: order.sessionId ?? { $exists: false } },
      {
        $set: { status: "cancelled", updatedAt: now, ...(order.sessionId && { paymentStatus: "failed" }) },
        $push: { timeline: { status: "cancelled", at: now, ...by, note } },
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
export function failPayment(transactionId: string, session?: ClientSession) {
  return payments.updateOne({ transactionId, status: "pending" }, { $set: { status: "failed" } }, { session });
}
