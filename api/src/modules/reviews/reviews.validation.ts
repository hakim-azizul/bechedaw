import { z } from "zod";
import { pageFields, sortField } from "../../middleware/pagination.js";
import { objectId } from "../../middleware/validate.js";

// Validates POST /api/reviews: the order, 1 to 5 whole stars, and a comment. The seller and the
// listing are not accepted here, because the server reads them from the order.
export const createReviewSchema = z.strictObject({
  orderId: objectId("Unknown order."),
  rating: z.number("Choose a rating.").int().min(1, "Choose 1 to 5 stars.").max(5, "Choose 1 to 5 stars."),
  comment: z.string().trim().min(1, "Write a comment.").max(500, "Use at most 500 characters."),
});

// Validates the query of GET /api/reviews for admins. Both filters are optional. Query values are
// text, so coerce turns "5" into 5.
// - q: a part of the comment, or of the name or email of the buyer or seller
export const adminReviewsSchema = z.strictObject({
  q: z.string().trim().max(100).optional(),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  sort: sortField("newest", "oldest", "rating_desc", "rating_asc"),
  ...pageFields,
});

// Validates the query of GET /api/reviews/mine: the sort (date or rating), plus page and limit.
export const myReviewsSchema = z.strictObject({
  sort: sortField("newest", "oldest", "rating_desc", "rating_asc"),
  ...pageFields,
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type AdminReviewsInput = z.infer<typeof adminReviewsSchema>;
export type MyReviewsInput = z.infer<typeof myReviewsSchema>;
