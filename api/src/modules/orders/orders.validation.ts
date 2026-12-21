import { z } from "zod";
import { pageFields, sortField } from "../../middleware/pagination.js";
import { objectId } from "../../middleware/validate.js";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "./orders.model.js";

// Validates POST /api/orders/checkout: what to buy and where to send it. There is no price on
// purpose: strictObject refuses one, and the server reads it from the database (NFR-SEC-01).
export const checkoutSchema = z.strictObject({
  listingId: objectId("Unknown listing."),
  shippingAddress: z.string().trim().min(1, "Address is required.").max(200, "Use at most 200 characters."),
  buyerContact: z.strictObject({
    name: z.string().trim().min(1, "Name is required.").max(100, "Use at most 100 characters."),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[\d\s-]{6,19}$/, "Enter a valid phone number."),
  }),
});

// Validates the query of GET /api/orders/mine and /sales: an optional status, the sort (date or
// amount), plus page and limit.
export const orderListSchema = z.strictObject({
  status: z.enum(ORDER_STATUSES).optional(),
  sort: sortField("newest", "oldest", "amount_desc", "amount_asc"),
  ...pageFields,
});

// Validates the query of GET /api/orders for admins. Every filter is optional.
// - from, to: days such as 2026-12-21; both days are included
// - refundStatus: only "pending", the refund requests that wait for a decision
// - q: an order id, or a part of the name or email of the buyer or seller
export const adminOrdersSchema = orderListSchema.extend({
  paymentStatus: z.enum(PAYMENT_STATUSES).optional(),
  refundStatus: z.literal("pending").optional(),
  from: z.iso.date().optional(),
  to: z.iso.date().optional(),
  sellerId: objectId("Unknown seller.").optional(),
  buyerId: objectId("Unknown buyer.").optional(),
  q: z.string().trim().max(100).optional(),
});

// Validates POST /api/orders/:id/refund-request: the buyer must say why.
export const refundRequestSchema = z.strictObject({
  reason: z.string().trim().min(1, "Give a reason.").max(500, "Use at most 500 characters."),
});

// Validates POST /api/orders/:id/refund-decision: yes or no, and a note that the buyer will read.
export const refundDecisionSchema = z.strictObject({
  decision: z.enum(["approved", "rejected"]),
  adminNote: z.string().trim().min(1, "Write a note.").max(300, "Use at most 300 characters."),
});

export type RefundDecisionInput = z.infer<typeof refundDecisionSchema>;
export type OrderListInput = z.infer<typeof orderListSchema>;
export type AdminOrdersInput = z.infer<typeof adminOrdersSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
