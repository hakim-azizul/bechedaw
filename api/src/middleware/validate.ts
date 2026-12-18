import type { z } from "zod";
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
