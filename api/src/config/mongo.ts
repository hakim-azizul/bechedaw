import { MongoClient, type ClientSession } from "mongodb";
import { env } from "./env.js";

// One client per server instance; app.ts connects it before every API route.
export const client = new MongoClient(env.MONGODB_URI, {
  maxPoolSize: 5,
  serverSelectionTimeoutMS: 5000,
});

export const db = client.db(env.MONGODB_DB);

// Runs several writes that all succeed or all fail. Pass `session` to each of them.
export function inTransaction(work: (session: ClientSession) => Promise<void>) {
  return client.withSession((session) => session.withTransaction(work));
}
