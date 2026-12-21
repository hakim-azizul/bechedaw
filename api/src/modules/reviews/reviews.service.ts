import { MongoServerError, ObjectId, type Filter } from "mongodb";
import { contains } from "../../db/contains.js";
import { HttpError } from "../../middleware/errors.js";
import { pageMeta, sortOrder, type Page, type SortName } from "../../middleware/pagination.js";
import { orders } from "../orders/orders.model.js";
import { withPerson } from "../orders/orders.service.js";
import { users, type User } from "../users/users.model.js";
import { reviews, type Review } from "./reviews.model.js";
import type { AdminReviewsInput, CreateReviewInput, MyReviewsInput } from "./reviews.validation.js";

type TrustScore = { averageRating: number | null; reviewCount: number };

export async function createReview(buyer: User, { orderId, rating, comment }: CreateReviewInput) {
  const order = await orders.findOne({ _id: orderId, buyerId: buyer._id });
  if (!order) throw new HttpError(404, "ERR_NOT_FOUND", "This order does not exist.");
  if (order.status !== "delivered") {
    throw new HttpError(409, "ERR_INVALID_STATUS", "You can review an order after it is delivered.");
  }

  const { sellerId, listingId } = order;
  const review = { _id: new ObjectId(), orderId, reviewerId: buyer._id, sellerId, listingId, rating, comment };
  await reviews.insertOne({ ...review, createdAt: new Date(), deletedAt: null }).catch((err) => {
    // A unique index allows one review per order, also after a double click or when an admin removed
    // the first one (Q-111).
    if (err instanceof MongoServerError && err.code === 11000) {
      throw new HttpError(409, "ERR_REVIEW_EXISTS", "You already reviewed this order.");
    }
    throw err;
  });
  return { id: review._id, rating, comment };
}

export function listMyReviews(buyer: User, page: MyReviewsInput) {
  return findPage({ reviewerId: buyer._id }, page);
}

// Public, so it only shows what a visitor may know: no ids and no item.
export async function listSellerReviews(sellerId: ObjectId, page: Page) {
  if (!(await users.findOne({ _id: sellerId, role: "seller" }, { projection: { _id: 1 } }))) {
    throw new HttpError(404, "ERR_NOT_FOUND", "This seller does not exist.");
  }
  const [{ data, meta }, trustScore] = await Promise.all([findPage({ sellerId }, page), getTrustScore(sellerId)]);
  const publicReviews = data.map(({ rating, comment, createdAt, reviewer }) => ({
    rating,
    comment,
    createdAt,
    name: reviewer?.name,
  }));
  return { data: { reviews: publicReviews, trustScore }, meta };
}

// For admins. `q` is a part of the comment, or of the name or email of the buyer or seller.
export async function searchReviews({ q, rating, ...page }: AdminReviewsInput) {
  return findPage({ ...(rating && { rating }), ...(q && (await matches(q))) }, page);
}

async function matches(q: string): Promise<Filter<Review>> {
  const ids = await users.distinct("_id", { $or: [{ name: contains(q) }, { email: contains(q) }] });
  return { $or: [{ comment: contains(q) }, { reviewerId: { $in: ids } }, { sellerId: { $in: ids } }] };
}

// Soft delete: the document stays, so the buyer cannot review the same order again (Q-111).
export async function removeReview(_id: ObjectId) {
  const { matchedCount } = await reviews.updateOne({ _id, deletedAt: null }, { $set: { deletedAt: new Date() } });
  if (!matchedCount) throw new HttpError(404, "ERR_NOT_FOUND", "This review does not exist.");
}

// The newest good reviews for the home page (docs/database/aggregation-pipelines.md, pipeline 9).
export function listTestimonials() {
  return reviews
    .aggregate([
      { $match: { rating: { $gte: 4 }, deletedAt: null } },
      { $sort: { createdAt: -1 } },
      { $limit: 6 },
      ...withPerson("reviewerId", "reviewer"),
      { $project: { _id: 0, comment: 1, rating: 1, name: "$reviewer.name" } },
    ])
    .toArray();
}

// Average rating with 1 decimal, and the number of reviews. Calculated on every read, never stored
// (docs/database/aggregation-pipelines.md, pipeline 8).
export async function getTrustScore(sellerId: ObjectId): Promise<TrustScore> {
  const [score] = await reviews
    .aggregate<TrustScore>([
      { $match: { sellerId, deletedAt: null } },
      { $group: { _id: "$sellerId", averageRating: { $avg: "$rating" }, reviewCount: { $sum: 1 } } },
      { $project: { averageRating: { $round: ["$averageRating", 1] }, reviewCount: 1, _id: 0 } },
    ])
    .toArray();
  return score ?? { averageRating: null, reviewCount: 0 };
}

type Person = { _id: ObjectId; name: string };
type ReviewRow = Omit<Review, "reviewerId" | "sellerId"> & { title: string; reviewer?: Person; seller?: Person };

// One page of reviews, newest first unless another sort is given, with the names of both sides and the
// item as it was sold. Nobody sees a removed review, not even its buyer or an admin.
async function findPage(where: Filter<Review>, { sort = "newest", page, limit }: Page & { sort?: SortName }) {
  const filter = { ...where, deletedAt: null };
  const [data, total] = await Promise.all([
    reviews
      .aggregate<ReviewRow>([
        { $match: filter },
        { $sort: sortOrder(sort) },
        { $skip: (page - 1) * limit },
        { $limit: limit },
        ...withPerson("reviewerId", "reviewer"),
        ...withPerson("sellerId", "seller"),
        { $lookup: { from: "orders", localField: "orderId", foreignField: "_id", as: "order" } },
        { $set: { title: { $first: "$order.snapshot.title" } } },
        { $unset: ["order", "reviewerId", "sellerId", "deletedAt"] },
      ])
      .toArray(),
    reviews.countDocuments(filter),
  ]);
  return { data, meta: pageMeta({ page, limit }, total) };
}
