import { ObjectId } from "mongodb";
import { z } from "zod";
import { HttpError } from "./errors.js";

// Checks request data against a Zod schema and returns it with the right types, or answers 422.
// Use z.strictObject() in schemas so that unknown fields such as `role` or `price` are rejected.
export function validate<T extends z.ZodType>(schema: T, data: unknown): z.output<T> {
  const result = schema.safeParse(data);
  if (result.success) return result.data;

  const details = result.error.issues.map((issue) => ({
    field: issue.code === "unrecognized_keys" ? issue.keys.join(", ") : issue.path.join("."),
    code: issue.code.toUpperCase(),
    message: issue.message,
  }));
  throw new HttpError(422, "ERR_VALIDATION", "Please check the highlighted fields.", details);
}

// A schema for an id inside a body or query: checks 24 hex characters and turns them into an ObjectId.
export const objectId = (message: string) =>
  z
    .string()
    .regex(/^[a-f0-9]{24}$/i, message)
    .transform((id) => new ObjectId(id));

// Turns an id from the URL into an ObjectId. A malformed id cannot exist, so it is a 404.
export function parseId(id: unknown): ObjectId {
  if (typeof id === "string" && /^[a-f0-9]{24}$/i.test(id)) return new ObjectId(id);
  throw new HttpError(404, "ERR_NOT_FOUND", "Nothing was found with this id.");
}
