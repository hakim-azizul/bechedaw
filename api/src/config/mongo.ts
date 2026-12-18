import { MongoClient } from "mongodb";
import { env } from "./env.js";

// One client per server instance; the driver connects on first use and reuses the pool.
export const client = new MongoClient(env.MONGODB_URI, {
  maxPoolSize: 5,
  serverSelectionTimeoutMS: 5000,
});

export const db = client.db(env.MONGODB_DB);
