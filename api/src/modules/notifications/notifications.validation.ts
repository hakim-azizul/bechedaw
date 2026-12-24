import { z } from "zod";
import { pageFields } from "../../middleware/pagination.js";

// Validates the query of GET /api/notifications: page, limit and an optional isRead filter.
export const notificationsSchema = z.strictObject({
  isRead: z.stringbool().optional(),
  ...pageFields,
});

export type NotificationsInput = z.infer<typeof notificationsSchema>;
