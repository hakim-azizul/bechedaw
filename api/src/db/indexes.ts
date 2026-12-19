import { db } from "../config/mongo.js";

let ready: Promise<unknown> | null = null;

// Creates every index of docs/database/indexes.md once per server instance. MongoDB skips the ones
// that already exist. Each task adds the indexes of its own collections. A failure is logged and
// tried again on the next request, so one wrong index cannot take the whole API down.
export function ensureIndexes() {
  ready ??= createAll().catch((err) => {
    ready = null;
    console.error("Indexes could not be created", err);
  });
  return ready;
}

// Fields that every public listing query filters on, so its indexes start with them.
const visible = { status: 1, sellerIsBanned: 1, deletedAt: 1 } as const;

function createAll() {
  return Promise.all([
    db.collection("categories").createIndexes([
      // strength 2 ignores upper and lower case, so "Books" and "books" are the same name
      { key: { name: 1 }, name: "name_unique", unique: true, collation: { locale: "en", strength: 2 } },
      { key: { slug: 1 }, name: "slug_unique", unique: true },
    ]),
    db.collection("listings").createIndexes([
      { key: { ...visible, categoryId: 1, createdAt: -1 } },
      { key: { ...visible, price: 1, createdAt: -1 } },
      { key: { ...visible, condition: 1, createdAt: -1 } },
      { key: { ...visible, views: -1 } },
      { key: { ...visible, categoryId: 1, price: 1 } },
      { key: { ...visible, isFeatured: 1, createdAt: -1 } },
      { key: { status: 1, createdAt: -1 } },
      { key: { sellerId: 1, createdAt: -1 } },
    ]),
    db.collection("orders").createIndexes([
      { key: { buyerId: 1, createdAt: -1 } },
      { key: { sellerId: 1, createdAt: -1 } },
      { key: { listingId: 1, status: 1 } },
      { key: { status: 1, createdAt: -1 } },
      { key: { status: 1, expiresAt: 1 } },
      // at most one unpaid order per listing
      { key: { listingId: 1 }, unique: true, partialFilterExpression: { status: "pending" } },
      { key: { sessionId: 1 }, unique: true, partialFilterExpression: { sessionId: { $type: "string" } } },
    ]),
    db.collection("payments").createIndexes([
      { key: { transactionId: 1 }, unique: true },
      // at most one successful payment per order
      { key: { orderId: 1 }, unique: true, partialFilterExpression: { status: "paid" } },
      { key: { orderId: 1, createdAt: -1 } },
      {
        key: { refundError: 1, createdAt: -1 },
        partialFilterExpression: { refundError: { $type: "string" } },
      },
      {
        key: { "gatewayResponse.paymentIntentId": 1 },
        partialFilterExpression: { "gatewayResponse.paymentIntentId": { $type: "string" } },
      },
    ]),
    db.collection("reviews").createIndexes([
      { key: { orderId: 1 }, unique: true }, // one review per order
      { key: { sellerId: 1, createdAt: -1 } },
      { key: { reviewerId: 1, createdAt: -1 } },
      { key: { rating: 1, createdAt: -1 } },
    ]),
    db.collection("sellerApplications").createIndexes([
      // at most one open application per user
      { key: { userId: 1 }, unique: true, partialFilterExpression: { status: "pending" } },
      { key: { status: 1, createdAt: -1 } },
    ]),
    db.collection("notifications").createIndex({ userId: 1, isRead: 1, createdAt: -1 }),
    // MongoDB deletes a counter by itself when its expiresAt has passed.
    db.collection("rateLimits").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
  ]);
}
