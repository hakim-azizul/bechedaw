import { z } from "zod";
import { pageFields, sortField } from "../../middleware/pagination.js";
import { objectId } from "../../middleware/validate.js";
import { ATTEMPT_STATUSES } from "./payments.model.js";

// Validates the address that Stripe sends the buyer back to: ?session_id=cs_... Other parts are ignored.
export const callbackSchema = z.object({
  session_id: z.string().startsWith("cs_").max(200),
});

// Validates POST /api/payments/retry: which order the buyer wants to pay.
export const retrySchema = z.strictObject({ orderId: objectId("Unknown order.") });

// Validates the query of GET /api/payments/history. Every filter is optional.
// - scope: "mine" = what I bought, "sales" = what I sold, "all" = everything (admins)
// - orderId: only the payments of this order
// - sort: by date or amount, newest first when left out
export const historySchema = z.strictObject({
  scope: z.enum(["mine", "sales", "all"]).optional(),
  orderId: objectId("Unknown order.").optional(),
  sort: sortField("newest", "oldest", "amount_desc", "amount_asc"),
  ...pageFields,
});

// Validates the query of GET /api/admin/transactions. from and to are days such as 2026-12-21; sort
// is by date or amount, newest first when left out.
export const transactionsSchema = z.strictObject({
  status: z.enum(ATTEMPT_STATUSES).optional(),
  method: z.literal("stripe").optional(),
  from: z.iso.date().optional(),
  to: z.iso.date().optional(),
  sort: sortField("newest", "oldest", "amount_desc", "amount_asc"),
  ...pageFields,
});

export type HistoryInput = z.infer<typeof historySchema>;
export type TransactionsInput = z.infer<typeof transactionsSchema>;
