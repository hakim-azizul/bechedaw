import { z } from "zod";
import { pageFields, sortField } from "../../middleware/pagination.js";

// Optional text: an empty value clears the field, so it is stored as null.
const clearable = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((value) => value || null);

// Validates PATCH /api/users/me; strictObject refuses role, sellerStatus and isBanned.
export const updateProfileSchema = z
  .strictObject({
    name: z.string().trim().min(1, "Name is required.").max(100),
    profileImage: z.url(),
    phone: clearable(20),
    address: clearable(200),
    businessName: z.string().trim().min(1, "Business name is required.").max(100),
    businessDescription: clearable(1000),
  })
  .partial();

// Validates the query of GET /api/users for admins: search, sort, page and limit.
export const usersSchema = z.strictObject({
  q: z.string().trim().max(100).optional(),
  sort: sortField("newest", "oldest", "name"),
  ...pageFields,
});

export type UsersInput = z.infer<typeof usersSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
