import type { ObjectId } from "mongodb";
import { db } from "../../config/mongo.js";

type TrustScore = { averageRating: number | null; reviewCount: number };

// Average rating with 1 decimal, and the number of reviews. Calculated on every read, never stored
// (docs/database/aggregation-pipelines.md, pipeline 8).
export async function getTrustScore(sellerId: ObjectId): Promise<TrustScore> {
  const [score] = await db
    .collection("reviews")
    .aggregate<TrustScore>([
      { $match: { sellerId } },
      { $group: { _id: "$sellerId", averageRating: { $avg: "$rating" }, reviewCount: { $sum: 1 } } },
      { $project: { averageRating: { $round: ["$averageRating", 1] }, reviewCount: 1, _id: 0 } },
    ])
    .toArray();
  return score ?? { averageRating: null, reviewCount: 0 };
}
