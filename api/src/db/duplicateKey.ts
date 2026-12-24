import { MongoServerError } from "mongodb";

// True when MongoDB refused a write because of a unique index; with `field`, only the index on that field.
export const isDuplicateKey = (err: unknown, field?: string) =>
  err instanceof MongoServerError && err.code === 11000 && (!field || field in err.keyPattern);
