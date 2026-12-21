import { ObjectId, type Filter } from "mongodb";
import { db, inTransaction } from "../../config/mongo.js";
import { contains } from "../../db/contains.js";
import { ownedBy } from "../../middleware/auth.js";
import { HttpError } from "../../middleware/errors.js";
import { pageMeta, type Page } from "../../middleware/pagination.js";
import { categories } from "../categories/categories.model.js";
import { notify } from "../notifications/notifications.service.js";
import { cancelAbandoned } from "../orders/checkout.service.js";
import { cancelOrdersOf } from "../orders/orders.service.js";
import { getBlockedUntil } from "../orders/payment-block.js";
import { getTrustScore } from "../reviews/reviews.service.js";
import { verifyImage } from "../uploads/uploads.service.js";
import { users, type User } from "../users/users.model.js";
import { listings, type Listing } from "./listings.model.js";
import type {
  AdminListingsInput,
  CreateListingInput,
  MyListingsInput,
  SearchListingsInput,
  UpdateListingInput,
} from "./listings.validation.js";

const notFound = () => new HttpError(404, "ERR_NOT_FOUND", "This listing does not exist.");
const sold = () =>
  new HttpError(409, "ERR_LISTING_SOLD", "This listing is sold, so it can no longer be changed.");
const inUse = () =>
  new HttpError(409, "ERR_LISTING_IN_USE", "A buyer is ordering this listing, so it cannot be deleted.");

// What everyone may find. Every public list starts from this filter.
export const visible = { status: "approved", sellerIsBanned: false, deletedAt: null } as const;

// True for a listing that no buyer is paying for right now. An expired reservation does not count.
export const notReserved = (): Filter<Listing> => ({ reservedUntil: { $not: { $gt: new Date() } } });
const isReserved = (listing: Pick<Listing, "reservedUntil">) => !!listing.reservedUntil && listing.reservedUntil > new Date();

export const sortBy = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  popular: { views: -1 },
} as const;

// Filters, sorts and pages inside MongoDB (docs/api/listings.md, Challenge 2).
export function searchListings(query: SearchListingsInput) {
  return findPage({ ...searchFilter(query), ...visible }, sortBy[query.sort], query);
}

// The same search for admins: listings in every status, also those of banned sellers.
export function searchAllListings(query: AdminListingsInput) {
  const { status, sellerId, isFeatured } = query;
  const filter = {
    ...searchFilter(query),
    deletedAt: null,
    ...(status && { status }),
    ...(sellerId && { sellerId }),
    ...(isFeatured !== undefined && { isFeatured }),
  };
  return findPage(filter, sortBy[query.sort], query);
}

function searchFilter(query: SearchListingsInput): Filter<Listing> {
  const { q, categoryId, minPrice, maxPrice, condition, location } = query;
  const price = { ...(minPrice !== undefined && { $gte: minPrice }), ...(maxPrice !== undefined && { $lte: maxPrice }) };

  return {
    ...(q && { $or: [{ title: contains(q) }, { description: contains(q) }] }),
    ...(categoryId && { categoryId }),
    ...(Object.keys(price).length && { price }),
    ...(condition && { condition }),
    ...(location && { location: contains(location) }),
  };
}

export function listFeatured() {
  return findCards({ ...visible, isFeatured: true }, sortBy.newest, { page: 1, limit: 8 });
}

// Who sees what is decided in Q-80: approved and sold listings are public. Pending and rejected ones
// are a preview for their seller. Admins can open everything.
export async function getListing(_id: ObjectId, viewer?: User) {
  const listing = await listings.findOne({ _id });
  if (!listing) throw notFound();

  const isAdmin = viewer?.role === "admin";
  const isOwner = !!viewer && listing.sellerId.equals(viewer._id);
  const isHidden = !!listing.deletedAt || listing.sellerIsBanned;
  const isPublic = !isHidden && (listing.status === "approved" || listing.status === "sold");
  if (!isPublic && !isAdmin && (isHidden || !isOwner)) throw notFound();

  const [[card], trustScore, blockedUntil] = await Promise.all([
    findCards({ _id }, sortBy.newest, { page: 1, limit: 1 }),
    getTrustScore(listing.sellerId),
    viewer && getBlockedUntil(viewer._id, _id),
  ]);
  if (!card) throw notFound();

  if (isPublic && listing.status === "approved" && !isOwner && !isAdmin) {
    await listings.updateOne({ _id }, { $inc: { views: 1 } });
    card.views++;
  }
  return {
    ...card,
    seller: { ...card.seller, trustScore },
    ...(!isPublic && { preview: true }),
    ...(viewer && { isWishlisted: viewer.wishlist.some((id) => id.equals(_id)) }),
    ...(blockedUntil && { blockedUntil }), // this buyer cancelled the payment too often (Q-107)
  };
}

type ListingCard = Pick<
  Listing,
  | "_id"
  | "title"
  | "description"
  | "images"
  | "price"
  | "condition"
  | "location"
  | "status"
  | "rejectionReason"
  | "views"
  | "isFeatured"
  | "createdAt"
> & {
  category: { _id: ObjectId; name: string; slug: string };
  seller: { _id: ObjectId; name: string };
  isReserved: boolean;
};

// One page of listings with the names of their category and seller. _id decides the order of equal
// values, so a listing never shows up on two pages.
function findCards(filter: Filter<Listing>, sort: Record<string, 1 | -1>, { page, limit }: Page) {
  const join = (from: string, localField: string, as: string, fields: object) => [
    { $lookup: { from, localField, foreignField: "_id", as, pipeline: [{ $project: fields }] } },
    { $set: { [as]: { $first: `$${as}` } } },
  ];
  return listings
    .aggregate<ListingCard>([
      { $match: filter },
      { $sort: { ...sort, _id: -1 } },
      { $skip: (page - 1) * limit },
      { $limit: limit },
      ...join("categories", "categoryId", "category", { name: 1, slug: 1 }),
      ...join("users", "sellerId", "seller", { name: 1 }),
      {
        $project: {
          title: 1,
          description: 1,
          images: 1,
          price: 1,
          condition: 1,
          location: 1,
          status: 1,
          rejectionReason: 1,
          views: 1,
          isFeatured: 1,
          createdAt: 1,
          category: 1,
          seller: 1,
          // Only says that someone is paying, not who.
          isReserved: { $gt: ["$reservedUntil", new Date()] },
        },
      },
    ])
    .toArray();
}

export async function findPage(filter: Filter<Listing>, sort: Record<string, 1 | -1>, page: Page) {
  const [data, total] = await Promise.all([
    findCards(filter, sort, page),
    listings.countDocuments(filter),
  ]);
  return { data, meta: pageMeta(page, total) };
}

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

  // New content needs a new approval; a new price or location does not (Q-47). Saving a rejected
  // listing sends it in again.
  const contentChanged = (["title", "description", "images", "categoryId", "condition"] as const).some(changed);
  if (contentChanged && isReserved(listing)) {
    throw new HttpError(409, "ERR_LISTING_RESERVED", "A buyer is ordering this listing. Try again later.");
  }
  // Someone may still have an old payment page open, with the old price and content.
  if (changed("price") || contentChanged) await cancelAbandoned(_id);
  if (changed("categoryId")) await checkCategory(input.categoryId!);

  const changes: Partial<Listing> = { ...input, updatedAt: new Date() };
  if (input.images) changes.images = await verifyImages(input.images, listing.images);
  if (contentChanged || listing.status === "rejected") {
    changes.status = "pending";
    changes.rejectionReason = null;
  }

  // A buyer may have reserved or bought it, or an admin may have decided, since it was read above.
  // Then nothing matches here, and the checks run again on the new state.
  const updated = await listings.findOneAndUpdate(
    { _id, status: listing.status, deletedAt: null, ...((changed("price") || contentChanged) && notReserved()) },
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

  await cancelAbandoned(_id);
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
  await users.updateMany({ wishlist: _id }, { $pull: { wishlist: _id } });
  return { deletedAt };
}

export function listMyListings(seller: User, { status, sort, page, limit }: MyListingsInput) {
  const filter = { sellerId: seller._id, deletedAt: null, ...(status && { status }) };
  return findPage(filter, sortBy[sort], { page, limit });
}

export function approveListing(_id: ObjectId) {
  return moderate(_id, "pending", { status: "approved", rejectionReason: null });
}

export function rejectListing(_id: ObjectId, reason: string) {
  return moderate(_id, "pending", { status: "rejected", rejectionReason: reason });
}

// Takes an inappropriate listing offline. It stays in the database for old orders (Q-36). Someone may be
// paying for it right now, so their order is cancelled too (Q-51).
export async function removeListing(_id: ObjectId, admin: User, reason: string) {
  const result = await moderate(_id, "approved", {
    status: "rejected",
    rejectionReason: reason,
    reservedBy: null,
    reservedUntil: null,
  });
  return { ...result, cancelledOrders: await cancelOrdersOf({ listingId: _id }, admin) };
}

// Saves the decision of an admin and tells the seller, both or neither. Only works when the listing
// still has the status `from`, so two admins cannot decide twice.
async function moderate(
  _id: ObjectId,
  from: Listing["status"],
  changes: Pick<Listing, "status" | "rejectionReason"> & Partial<Listing>,
) {
  const { status, rejectionReason } = changes;
  await inTransaction(async (session) => {
    const listing = await listings.findOneAndUpdate(
      { _id, status: from, deletedAt: null },
      { $set: { ...changes, updatedAt: new Date() } },
      { session },
    );
    if (!listing) {
      const current = await listings.findOne({ _id, deletedAt: null }, { session });
      if (!current) throw notFound();
      throw new HttpError(409, "ERR_INVALID_STATUS", `This listing is ${current.status}, not ${from}.`);
    }
    const approved = status === "approved";
    await notify(
      {
        userId: listing.sellerId,
        type: approved ? "listing_approved" : "listing_rejected",
        title: approved ? "Listing approved" : from === "approved" ? "Listing removed" : "Listing rejected",
        message: approved
          ? `"${listing.title}" is now visible to buyers.`
          : `"${listing.title}" is not visible to buyers. Reason: ${rejectionReason}`,
        relatedId: _id,
      },
      session,
    );
  });
  return { status, rejectionReason };
}

export async function featureListing(_id: ObjectId, isFeatured: boolean) {
  const { matchedCount } = await listings.updateOne(
    { _id, deletedAt: null },
    { $set: { isFeatured, updatedAt: new Date() } },
  );
  if (!matchedCount) throw notFound();
  return { isFeatured };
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
