import { z } from "zod";

// Validates POST /api/uploads/sign: what the user wants to upload, checked before anything is sent.
// The allowed types and the size limit depend on `kind`, so the service checks those.
export const signSchema = z.strictObject({
  kind: z.enum(["listing-image", "profile-image", "category-image", "nid-document"]),
  contentType: z.string(),
  size: z.int().positive(),
});

export type SignInput = z.infer<typeof signSchema>;
