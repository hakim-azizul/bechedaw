import { ObjectId } from "mongodb";
import { z } from "zod";
import { pageFields } from "../../middleware/pagination.js";
import { CONDITIONS, LISTING_STATUSES } from "./listings.model.js";

// Validates POST /api/listings. Every field is required. `status` and `sellerId` are not in the
// list, so sending them is refused: the server sets them.
// - categoryId: 24 hex characters, turned into an ObjectId
// - price: above 0, with at most 2 decimals
export const createListingSchema = z.strictObject({
  title: z.string().trim().min(1, "Title is required.").max(100, "Use at most 100 characters."),
  description: z
    .string()
    .trim()
    .min(1, "Description is required.")
    .max(2000, "Use at most 2000 characters."),
  categoryId: z
    .string()
    .regex(/^[a-f0-9]{24}$/i, "Choose a category.")
    .transform((id) => new ObjectId(id)),
  condition: z.enum(CONDITIONS, "Choose a condition."),
  price: z
    .number("Enter a price.")
    .positive("The price must be above 0.")
    .max(100_000_000, "The price is too high.")
    .multipleOf(0.01, "Use at most 2 decimals."),
  location: z.string().trim().min(1, "Location is required.").max(100, "Use at most 100 characters."),
  images: z.array(z.url()).min(1, "Add at least one image.").max(5, "Add at most 5 images."),
});

// Validates PATCH /api/listings/:id: the same rules, but every field may be left out.
export const updateListingSchema = createListingSchema.partial();

// Validates the query of GET /api/listings/mine: an optional status, plus page and limit.
export const myListingsSchema = z.strictObject({
  status: z.enum(LISTING_STATUSES).optional(),
  ...pageFields,
});

export type CreateListingInput = z.infer<typeof createListingSchema>;
export type UpdateListingInput = z.infer<typeof updateListingSchema>;
export type MyListingsInput = z.infer<typeof myListingsSchema>;
