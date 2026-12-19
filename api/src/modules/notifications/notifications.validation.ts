import { z } from "zod";
import { pageFields } from "../../middleware/pagination.js";

// Validates the query of GET /api/notifications: page and limit, plus an optional isRead to see only
// read or only unread ones. stringbool turns the text "true" or "false" into a boolean.
export const notificationsSchema = z.strictObject({
  isRead: z.stringbool().optional(),
  ...pageFields,
});

export type NotificationsInput = z.infer<typeof notificationsSchema>;
