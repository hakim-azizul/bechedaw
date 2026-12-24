import { z } from "zod";
import { pageFields, sortField } from "../../middleware/pagination.js";
import { APPLICATION_STATUSES } from "./seller-applications.model.js";

// Validates a new seller application; the Cloudinary document may be added later.
export const applySchema = z.strictObject({
  businessName: z
    .string()
    .trim()
    .min(1, "Business name is required.")
    .max(100, "Use at most 100 characters."),
  businessDescription: z
    .string()
    .trim()
    .max(1000, "Use at most 1000 characters.")
    .transform((value) => value || null)
    .default(null),
  nidOrDocument: z.string().optional(),
});

// Validates adding the document to an application that has none yet.
export const attachDocumentSchema = z.strictObject({ publicId: z.string() });

// Validates the required reason for rejecting an application or listing, or for a ban.
export const rejectSchema = z.strictObject({
  reason: z.string().trim().min(1, "Give a reason.").max(300, "Use at most 300 characters."),
});

// Validates the query of the admin lists: an optional status, newest or oldest first, plus page and limit.
export const listByStatusSchema = z.strictObject({
  status: z.enum(APPLICATION_STATUSES).optional(),
  sort: sortField("newest", "oldest"),
  ...pageFields,
});

export type ApplyInput = z.infer<typeof applySchema>;
export type ListByStatusInput = z.infer<typeof listByStatusSchema>;
