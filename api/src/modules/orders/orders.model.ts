import type { ObjectId } from "mongodb";
import { db } from "../../config/mongo.js";

// Values are defined in docs/domain/state-machines.md.
export const ORDER_STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"] as const;
export const PAYMENT_STATUSES = ["unpaid", "paid", "failed", "refunded"] as const; // of the order
type OrderStatus = (typeof ORDER_STATUSES)[number];

// Fields are defined in docs/database/collections/orders.md.
export type Order = {
  _id: ObjectId;
  buyerId: ObjectId;
  sellerId: ObjectId;
  listingId: ObjectId;
  amount: number;
  currency: string;
  status: OrderStatus;
  paymentStatus: (typeof PAYMENT_STATUSES)[number];
  shippingAddress: string;
  buyerContact: { name: string; phone: string };
  snapshot: { title: string; price: number; image: string; sellerName: string };
  timeline: TimelineEntry[];
  sessionId?: string; // the current Stripe session; missing until there is one, never null
  payUntil?: Date; // how long the buyer can pay; missing until there is a Stripe session
  isPaying?: boolean; // true while the buyer is on Stripe's page; not returned by the API
  expiresAt: Date;
  deliveredBy: "buyer" | "seller" | null;
  deliveredAt: Date | null;
  refundRequest?: RefundRequest; // missing until the buyer asks for a refund
  createdAt: Date;
  updatedAt: Date;
};

export type RefundRequest = {
  status: "pending" | "approved" | "rejected";
  reason: string;
  requestedAt: Date;
  decidedAt: Date | null;
  decidedBy: ObjectId | null;
  adminNote: string | null;
  refundError: string | null;
};

export type TimelineEntry = {
  status: OrderStatus;
  at: Date;
  byRole: "buyer" | "seller" | "admin" | "system";
  byUserId: ObjectId | null;
  note: string;
};

export const orders = db.collection<Order>("orders");
