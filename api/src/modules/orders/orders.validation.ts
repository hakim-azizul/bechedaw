import { z } from "zod";
import { objectId } from "../../middleware/validate.js";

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

export type CheckoutInput = z.infer<typeof checkoutSchema>;
