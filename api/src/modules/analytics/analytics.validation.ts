import { z } from "zod";

// Validates the query of GET /api/analytics/seller/revenue-trends: how many months, 12 at most. Query
// values are text, so coerce turns "6" into 6.
export const trendSchema = z.strictObject({
  months: z.coerce.number().int().min(1).max(12).default(12),
});
