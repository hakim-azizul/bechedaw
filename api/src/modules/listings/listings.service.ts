import { ObjectId, type Filter } from "mongodb";
import { db } from "../../config/mongo.js";
import { ownedBy } from "../../middleware/auth.js";
import { HttpError } from "../../middleware/errors.js";
import { findPage } from "../../middleware/pagination.js";
import { categories } from "../categories/categories.model.js";
import { verifyImage } from "../uploads/uploads.service.js";
import type { User } from "../users/users.model.js";
import { listings, type Listing } from "./listings.model.js";
import type { CreateListingInput, MyListingsInput, UpdateListingInput } from "./listings.validation.js";

const notFound = () => new HttpError(404, "ERR_NOT_FOUND", "This listing does not exist.");
const sold = () =>
  new HttpError(409, "ERR_LISTING_SOLD", "This listing is sold, so it can no longer be changed.");
const inUse = () =>
  new HttpError(409, "ERR_LISTING_IN_USE", "A buyer is ordering this listing, so it cannot be deleted.");

// True for a listing that no buyer is paying for right now. An expired reservation does not count.
const notReserved = (): Filter<Listing> => ({ reservedUntil: { $not: { $gt: new Date() } } });
const isReserved = (listing: Listing) => !!listing.reservedUntil && listing.reservedUntil > new Date();

export async function createListing(seller: User, input: CreateListingInput) {
  await checkCategory(input.categoryId);
  const now = new Date();
  const listing: Listing = {
    _id: new ObjectId(),
    ...input,
    images: await verifyImages(input.images),
    sellerId: seller._id,
    status: "pending",
    isFeatured: false,
    views: 0,
    createdAt: now,
    updatedAt: now,
    reservedBy: null,
    reservedUntil: null,
    deletedAt: null,
    rejectionReason: null,
    sellerIsBanned: false,
  };
  await listings.insertOne(listing);
  return { id: listing._id, status: listing.status };
}

// Rules: docs/api/listings.md, API-LISTING-05. A form may send every field, so only real changes count.
export async function updateListing(
  _id: ObjectId,
  seller: User,
  input: UpdateListingInput,
): Promise<{ id: ObjectId; status: Listing["status"] }> {
  const listing = await listings.findOne({ _id, sellerId: seller._id, deletedAt: null });
  if (!listing) throw notFound();
  if (listing.status === "sold") throw sold();

  const changed = (field: keyof UpdateListingInput) =>
    input[field] !== undefined && JSON.stringify(input[field]) !== JSON.stringify(listing[field]);

  if (changed("price") && isReserved(listing)) {
    throw new HttpError(409, "ERR_PRICE_FROZEN", "A buyer is ordering this listing, so the price cannot change.");
  }
  if (changed("categoryId")) await checkCategory(input.categoryId!);

  const changes: Partial<Listing> = { ...input, updatedAt: new Date() };
  if (input.images) changes.images = await verifyImages(input.images, listing.images);

  // New content needs a new approval; a new price or location does not (Q-47). Saving a rejected
  // listing sends it in again.
  const contentChanged = (["title", "description", "images", "categoryId", "condition"] as const).some(changed);
  if (contentChanged || listing.status === "rejected") {
    changes.status = "pending";
    changes.rejectionReason = null;
  }

  // A buyer may have reserved or bought it, or an admin may have decided, since it was read above.
  // Then nothing matches here, and the checks run again on the new state.
  const updated = await listings.findOneAndUpdate(
    { _id, status: listing.status, deletedAt: null, ...(changed("price") && notReserved()) },
    { $set: changes },
    { returnDocument: "after" },
  );
  if (!updated) return updateListing(_id, seller, input);
  return { id: _id, status: updated.status };
}

// Soft delete: the document stays, so old orders and reviews keep working (Q-46).
export async function deleteListing(_id: ObjectId, user: User) {
  const listing = await listings.findOne({ _id, deletedAt: null, ...ownedBy(user, "sellerId") });
  if (!listing) throw notFound();
  if (listing.status === "sold") throw sold();

  const openOrder = await db
    .collection("orders")
    .findOne({ listingId: _id, status: { $in: ["pending", "confirmed", "shipped"] } });
  if (openOrder) throw inUse();

  // The conditions are checked again in the same step, in case a buyer reserves it right now.
  const deletedAt = new Date();
  const { modifiedCount } = await listings.updateOne(
    { _id, deletedAt: null, status: { $ne: "sold" }, ...notReserved() },
    { $set: { deletedAt, updatedAt: deletedAt } },
  );
  if (!modifiedCount) throw inUse();
  return { deletedAt };
}

export function listMyListings(seller: User, { status, page, limit }: MyListingsInput) {
  return findPage(
    listings,
    { sellerId: seller._id, deletedAt: null, ...(status && { status }) },
    { page, limit },
    // The seller must not see which buyer is paying.
    { sort: { createdAt: -1, _id: -1 }, projection: { reservedBy: 0 } },
  );
}

async function checkCategory(_id: ObjectId) {
  if (await categories.findOne({ _id, isActive: true })) return;
  throw new HttpError(422, "ERR_VALIDATION", "Please check the highlighted fields.", [
    { field: "categoryId", code: "INVALID_CATEGORY", message: "Choose an active category." },
  ]);
}

// Images that were already saved with the listing are not checked again.
function verifyImages(urls: string[], saved: string[] = []) {
  return Promise.all(
    urls.map((url) => (saved.includes(url) ? url : verifyImage("listing-image", url, "images"))),
  );
}
