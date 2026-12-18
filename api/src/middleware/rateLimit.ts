import { db } from "../config/mongo.js";
import { HttpError } from "./errors.js";

const WINDOW_MS = 15 * 60 * 1000;

// Allowed requests per key in each 15-minute window (docs/api/middleware.md).
const limits = { "auth-ip": 100, "login-email": 10, upload: 30 };

// The counters live in MongoDB, because serverless instances do not share memory.
const counters = db.collection<{ _id: string; count: number; expiresAt: Date }>("rateLimits");

// Counts one request for this key and answers 429 when it is over the limit.
// Returns a function that takes the count back, for limits that should count only failures.
export async function rateLimit(bucket: keyof typeof limits, key = "unknown") {
  const now = Date.now();
  const windowStart = now - (now % WINDOW_MS);
  const windowEnd = windowStart + WINDOW_MS;

  const _id = `${bucket}:${key}:${windowStart}`;

  const counter = await counters.findOneAndUpdate(
    { _id },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(windowEnd) } },
    { upsert: true, returnDocument: "after" },
  );
  const count = counter?.count ?? 1;

  // Lets MongoDB delete old counters by itself. Does nothing when the index already exists.
  if (count === 1) await counters.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });

  if (count > limits[bucket]) {
    const minutes = Math.ceil((windowEnd - now) / 60_000);
    throw new HttpError(429, "ERR_RATE_LIMIT", `Too many attempts. Try again in ${minutes} min.`);
  }

  return () => counters.updateOne({ _id }, { $inc: { count: -1 } });
}
