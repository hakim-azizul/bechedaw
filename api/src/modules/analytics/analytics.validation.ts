import { z } from "zod";

// Validates the query of GET /api/analytics/seller/revenue-trends: 1 to 12 months.
export const trendSchema = z.strictObject({
  months: z.coerce.number().int().min(1).max(12).default(12),
});
