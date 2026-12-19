import { z } from "zod";

// Validates the address that Stripe sends the buyer back to: ?session_id=cs_... Other parts are ignored.
export const callbackSchema = z.object({
  session_id: z.string().startsWith("cs_").max(200),
});
