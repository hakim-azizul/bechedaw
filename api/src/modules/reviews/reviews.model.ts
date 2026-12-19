import type { ObjectId } from "mongodb";
import { db } from "../../config/mongo.js";

// Fields are defined in docs/database/collections/reviews.md.
export type Review = {
  _id: ObjectId;
  orderId: ObjectId;
  reviewerId: ObjectId;
  sellerId: ObjectId;
  listingId: ObjectId;
  rating: number;
  comment: string;
  createdAt: Date;
};

export const reviews = db.collection<Review>("reviews");
