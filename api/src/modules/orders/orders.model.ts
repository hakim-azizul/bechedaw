import type { ObjectId } from "mongodb";
import { db } from "../../config/mongo.js";

// Values are defined in docs/domain/state-machines.md.
export const ORDER_STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"] as const;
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
  paymentStatus: "unpaid" | "paid" | "failed" | "refunded";
  shippingAddress: string;
  buyerContact: { name: string; phone: string };
  snapshot: { title: string; price: number; image: string; sellerName: string };
  timeline: TimelineEntry[];
  sessionId?: string; // the current Stripe session; missing until there is one, never null
  expiresAt: Date;
  deliveredBy: "buyer" | "seller" | null;
  deliveredAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export type TimelineEntry = {
  status: OrderStatus;
  at: Date;
  byRole: "buyer" | "seller" | "admin" | "system";
  byUserId: ObjectId | null;
  note: string;
};

export const orders = db.collection<Order>("orders");
