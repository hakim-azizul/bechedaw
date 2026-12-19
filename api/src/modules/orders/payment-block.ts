import type { ClientSession, ObjectId } from "mongodb";
import { db } from "../../config/mongo.js";

const MAX_CANCELS = 3;
const WINDOW_MS = 30 * 60_000;

// When a buyer cancelled the payment of a listing. Shares its collection with the rate limits, where an
// index on expiresAt deletes old documents (docs/api/middleware.md).
const cancels = db.collection<{ _id: string; cancelledAt: Date[]; expiresAt: Date }>("rateLimits");

const key = (buyerId: ObjectId, listingId: ObjectId) => `payment-cancel:${buyerId}:${listingId}`;

// Remembers one cancelled payment and forgets those from more than 30 minutes ago.
export async function countCancel(buyerId: ObjectId, listingId: ObjectId, session: ClientSession) {
  const now = new Date();
  const recent = {
    $filter: {
      input: { $ifNull: ["$cancelledAt", []] },
      cond: { $gt: ["$$this", new Date(now.getTime() - WINDOW_MS)] },
    },
  };
  await cancels.updateOne(
    { _id: key(buyerId, listingId) },
    [{ $set: { cancelledAt: { $concatArrays: [recent, [now]] }, expiresAt: new Date(now.getTime() + WINDOW_MS) } }],
    { upsert: true, session },
  );
}

// Until when this buyer may not order this listing: 30 minutes after the third cancel (Q-107).
export async function getBlockedUntil(buyerId: ObjectId, listingId: ObjectId) {
  const found = await cancels.findOne({ _id: key(buyerId, listingId), expiresAt: { $gt: new Date() } });
  return found && found.cancelledAt.length >= MAX_CANCELS ? found.expiresAt : null;
}
