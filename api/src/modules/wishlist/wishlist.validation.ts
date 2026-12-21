import { z } from "zod";
import { pageFields } from "../../middleware/pagination.js";

// Validates the query of GET /api/wishlist: newest or oldest listing first, or by price, plus page and limit.
export const wishlistSchema = z.strictObject({
  sort: z.enum(["newest", "oldest", "price_asc", "price_desc"]).default("newest"),
  ...pageFields,
});

export type WishlistInput = z.infer<typeof wishlistSchema>;
