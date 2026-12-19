import { z } from "zod";
import { pageFields } from "../../middleware/pagination.js";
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

// Validates the query of GET /api/orders/mine and /sales: an optional status, plus page and limit.
export const orderListSchema = z.strictObject({
  status: z.enum(ORDER_STATUSES).optional(),
  ...pageFields,
});

// Validates the query of GET /api/orders for admins. Every filter is optional.
// - from, to: days such as 2026-12-21; both days are included
// - q: an order id, or a part of the name or email of the buyer or seller
export const adminOrdersSchema = orderListSchema.extend({
  paymentStatus: z.enum(PAYMENT_STATUSES).optional(),
  from: z.iso.date().optional(),
  to: z.iso.date().optional(),
  sellerId: objectId("Unknown seller.").optional(),
  buyerId: objectId("Unknown buyer.").optional(),
  q: z.string().trim().max(100).optional(),
});

export type OrderListInput = z.infer<typeof orderListSchema>;
export type AdminOrdersInput = z.infer<typeof adminOrdersSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
