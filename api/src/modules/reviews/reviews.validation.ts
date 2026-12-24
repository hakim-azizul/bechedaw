import { z } from "zod";
import { pageFields, sortField } from "../../middleware/pagination.js";
import { objectId } from "../../middleware/validate.js";

// Validates POST /api/reviews; the seller and the listing are read from the order, not sent.
export const createReviewSchema = z.strictObject({
  orderId: objectId("Unknown order."),
  rating: z.number("Choose a rating.").int().min(1, "Choose 1 to 5 stars.").max(5, "Choose 1 to 5 stars."),
  comment: z.string().trim().min(1, "Write a comment.").max(500, "Use at most 500 characters."),
});

// Validates the query of GET /api/reviews for admins: optional text and rating filters.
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
