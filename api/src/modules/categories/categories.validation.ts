import { z } from "zod";

const name = z.string().trim().min(1, "Name is required.").max(50, "Use at most 50 characters.");
// An empty description is stored as null.
const description = z
  .string()
  .trim()
  .max(300, "Use at most 300 characters.")
  .transform((value) => value || null);
const image = z.url().nullable(); // null removes the image

// Validates POST /api/categories. Only the name is required; the slug is made by the server.
export const createCategorySchema = z.strictObject({
  name,
  description: description.default(null),
  image: image.default(null),
  isActive: z.boolean().default(true),
});

// Validates PATCH /api/categories/:id. Every field may be left out; only the ones sent are changed.
// It has no defaults, because a default would overwrite a field that was not sent.
export const updateCategorySchema = z
  .strictObject({ name, description, image, isActive: z.boolean() })
  .partial();

// Validates the query of GET /api/categories. Query values are text, so "true" and "false" are
// turned into a real boolean. Without the parameter only active categories are returned.
export const listCategoriesSchema = z.strictObject({
  activeOnly: z.stringbool().default(true),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
