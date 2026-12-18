import { ObjectId } from "mongodb";
import { z } from "zod";
import { pageFields } from "../../middleware/pagination.js";
import { CONDITIONS, LISTING_STATUSES } from "./listings.model.js";

// Checks an id of 24 hex characters and turns it into an ObjectId.
const objectId = (message: string) =>
  z
    .string()
    .regex(/^[a-f0-9]{24}$/i, message)
    .transform((id) => new ObjectId(id));
const categoryId = objectId("Choose a category.");

// Validates POST /api/listings. Every field is required. `status` and `sellerId` are not in the
// list, so sending them is refused: the server sets them.
// - price: at least 100 BDT, because Stripe refuses very small payments (Q-104), with at most 2 decimals
export const createListingSchema = z.strictObject({
  title: z.string().trim().min(1, "Title is required.").max(100, "Use at most 100 characters."),
  description: z
    .string()
    .trim()
    .min(1, "Description is required.")
    .max(2000, "Use at most 2000 characters."),
  categoryId,
  condition: z.enum(CONDITIONS, "Choose a condition."),
  price: z
    .number("Enter a price.")
    .min(100, "The lowest price is BDT 100.")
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

// Validates the query of GET /api/listings (the operators are listed in docs/api/listings.md).
// Every filter is optional. Prices arrive as text, so coerce turns "500" into 500.
export const searchListingsSchema = z.strictObject({
  q: z.string().trim().max(100).optional(),
  categoryId: categoryId.optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().positive().optional(),
  condition: z.enum(CONDITIONS).optional(),
  location: z.string().trim().max(100).optional(),
  sort: z.enum(["newest", "price_asc", "price_desc", "popular"]).default("newest"),
  ...pageFields,
});

// Validates the query of GET /api/admin/listings: everything from the public search, plus three
// filters for admins. stringbool turns the text "true" or "false" into a boolean.
export const adminListingsSchema = searchListingsSchema.extend({
  status: z.enum(LISTING_STATUSES).optional(),
  sellerId: objectId("Unknown seller.").optional(),
  isFeatured: z.stringbool().optional(),
});

// Validates featuring (true) or unfeaturing (false) a listing.
export const featureSchema = z.strictObject({ isFeatured: z.boolean() });

export type CreateListingInput = z.infer<typeof createListingSchema>;
export type UpdateListingInput = z.infer<typeof updateListingSchema>;
export type SearchListingsInput = z.infer<typeof searchListingsSchema>;
export type AdminListingsInput = z.infer<typeof adminListingsSchema>;
export type MyListingsInput = z.infer<typeof myListingsSchema>;
