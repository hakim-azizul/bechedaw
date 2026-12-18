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

function createAll() {
  return Promise.all([
    db.collection("categories").createIndexes([
      // strength 2 ignores upper and lower case, so "Books" and "books" are the same name
      { key: { name: 1 }, name: "name_unique", unique: true, collation: { locale: "en", strength: 2 } },
      { key: { slug: 1 }, name: "slug_unique", unique: true },
    ]),
    // MongoDB deletes a counter by itself when its expiresAt has passed.
    db.collection("rateLimits").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
  ]);
}
