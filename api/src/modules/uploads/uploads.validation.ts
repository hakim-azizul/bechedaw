import { z } from "zod";

// Validates POST /api/uploads/sign; the service checks the type and size allowed for each kind.
export const signSchema = z.strictObject({
  kind: z.enum(["listing-image", "profile-image", "category-image", "nid-document"]),
  contentType: z.string(),
  size: z.int().positive(),
});

export type SignInput = z.infer<typeof signSchema>;
