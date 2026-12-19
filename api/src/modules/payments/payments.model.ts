import type { ObjectId } from "mongodb";
import { db } from "../../config/mongo.js";

// Fields are defined in docs/database/collections/payments.md. One document per payment attempt.
export type Payment = {
  _id: ObjectId;
  orderId: ObjectId;
  transactionId: string; // the id of the Stripe Checkout Session
  amount: number;
  method: "stripe";
  status: "pending" | "paid" | "failed" | "refunded";
  gatewayResponse: { paymentIntentId: string | null };
  refundError: string | null;
  refundAttempts: number;
  refundReason: string | null;
  stripeRefundId: string | null;
  createdAt: Date;
};

export const payments = db.collection<Payment>("payments");
