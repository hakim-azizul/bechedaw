import type { ObjectId } from "mongodb";
import { inTransaction } from "../../config/mongo.js";
import { HttpError } from "../../middleware/errors.js";
import { notify } from "../notifications/notifications.service.js";
import { payments, type Payment } from "../payments/payments.model.js";
import { refundFailed, refundPayment } from "../payments/refund.service.js";
import type { User } from "../users/users.model.js";
import { orders, type RefundRequest } from "./orders.model.js";
import type { RefundDecisionInput } from "./orders.validation.js";

const notFound = () => new HttpError(404, "ERR_NOT_FOUND", "This order does not exist.");

// How long a buyer can still ask after the seller marked the order as delivered (Q-41).
const REFUND_WINDOW_MS = 3 * 24 * 60 * 60_000;

// The buyer asks for the money back, once per order. An admin decides.
export async function requestRefund(_id: ObjectId, buyer: User, reason: string) {
  const now = new Date();
  const refundRequest: RefundRequest = {
    status: "pending",
    reason,
    requestedAt: now,
    decidedAt: null,
    decidedBy: null,
    adminNote: null,
    refundError: null,
  };
  // All conditions are checked in the same step as the change, so the order cannot be delivered, or get
  // a second request, at this very moment.
  const { matchedCount } = await orders.updateOne(
    {
      _id,
      buyerId: buyer._id,
      paymentStatus: "paid",
      refundRequest: { $exists: false },
      $or: [
        { status: { $in: ["confirmed", "shipped"] } },
        {
          status: "delivered",
          deliveredBy: "seller",
          deliveredAt: { $gt: new Date(now.getTime() - REFUND_WINDOW_MS) },
        },
      ],
    },
    { $set: { refundRequest, updatedAt: now } },
  );
  if (!matchedCount) {
    const order = await orders.findOne({ _id, buyerId: buyer._id });
    if (!order) throw notFound();
    if (order.refundRequest) {
      throw new HttpError(409, "ERR_REFUND_EXISTS", "You already asked for a refund for this order.");
    }
    throw new HttpError(409, "ERR_REFUND_WINDOW_CLOSED", "A refund is not possible for this order any more.");
  }
  const { refundError: _refundError, ...shown } = refundRequest;
  return { refundRequest: shown };
}

// An admin decides once. Approving also sends the money back; when that fails the request stays
// approved, and the admin can try again from the needs-attention list (Q-61).
export async function decideRefund(_id: ObjectId, admin: User, { decision, adminNote }: RefundDecisionInput) {
  const now = new Date();
  const isApproved = decision === "approved";
  const decided = { status: decision, decidedBy: admin._id, decidedAt: now, adminNote };
  // Filled before the refund starts, so the admin also sees it when the server stops halfway.
  const refundError = isApproved ? "The refund has not finished." : null;
  let payment: Payment | null = null;

  await inTransaction(async (session) => {
    const order = await orders.findOneAndUpdate(
      { _id, "refundRequest.status": "pending" },
      {
        $set: {
          "refundRequest.status": decision,
          "refundRequest.decidedBy": admin._id,
          "refundRequest.decidedAt": now,
          "refundRequest.adminNote": adminNote,
          "refundRequest.refundError": refundError,
          updatedAt: now,
        },
      },
      { returnDocument: "after", session },
    );
    if (!order) {
      if (!(await orders.findOne({ _id, refundRequest: { $exists: true } }, { session }))) throw notFound();
      throw new HttpError(409, "ERR_REFUND_DECIDED", "This refund request is already decided.");
    }
    if (isApproved) {
      payment = await payments.findOneAndUpdate(
        { orderId: _id, status: "paid" },
        { $set: { refundError } },
        { session },
      );
    }
    await notify(
      {
        userId: order.buyerId,
        type: "order_status",
        title: `Refund request ${decision}`,
        message: `Your refund request for "${order.snapshot.title}" was ${decision}: ${adminNote}`,
        relatedId: _id,
      },
      session,
    );
  });

  if (payment && !(await refundPayment(payment))) throw refundFailed();
  return { refundRequest: decided, paymentStatus: isApproved ? "refunded" : "paid" };
}
