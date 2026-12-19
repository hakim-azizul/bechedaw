import { z } from "zod";
import { objectId } from "../../middleware/validate.js";

// Validates the address that Stripe sends the buyer back to: ?session_id=cs_... Other parts are ignored.
export const callbackSchema = z.object({
  session_id: z.string().startsWith("cs_").max(200),
});

// Validates POST /api/payments/retry: which order the buyer wants to pay.
export const retrySchema = z.strictObject({ orderId: objectId("Unknown order.") });
