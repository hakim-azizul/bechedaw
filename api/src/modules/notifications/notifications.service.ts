import { ObjectId, type ClientSession } from "mongodb";
import { db } from "../../config/mongo.js";
import { HttpError } from "../../middleware/errors.js";
import { pageMeta } from "../../middleware/pagination.js";
import type { User } from "../users/users.model.js";
import type { NotificationsInput } from "./notifications.validation.js";

// Types are defined in docs/domain/state-machines.md, fields in docs/database/collections/notifications.md.
export type Notification = {
  _id: ObjectId;
  userId: ObjectId;
  type:
    | "listing_approved"
    | "listing_rejected"
    | "application_approved"
    | "application_rejected"
    | "order_placed"
    | "payment_success"
    | "order_status";
  title: string;
  message: string;
  isRead: boolean;
  relatedId: ObjectId | null;
  createdAt: Date;
};

export const notifications = db.collection<Notification>("notifications");

// Pass the session of a transaction, so the notification only exists when the whole change is saved.
export function notify(
  input: Pick<Notification, "userId" | "type" | "title" | "message" | "relatedId">,
  session?: ClientSession,
) {
  const notification = { _id: new ObjectId(), ...input, isRead: false, createdAt: new Date() };
  return notifications.insertOne(notification, { session });
}

// Every query below contains the user's own id, so nobody can read or change the notifications of
// someone else, not even an admin.
export async function listNotifications(user: User, { isRead, page, limit }: NotificationsInput) {
  const filter = { userId: user._id, ...(isRead !== undefined && { isRead }) };
  const [data, total] = await Promise.all([
    notifications
      .find(filter, { projection: { userId: 0 } })
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray(),
    notifications.countDocuments(filter),
  ]);
  return { data, meta: pageMeta({ page, limit }, total) };
}

export async function countUnread(user: User) {
  return { unread: await notifications.countDocuments({ userId: user._id, isRead: false }) };
}

export async function markRead(_id: ObjectId, user: User) {
  const { matchedCount } = await notifications.updateOne({ _id, userId: user._id }, { $set: { isRead: true } });
  if (!matchedCount) throw new HttpError(404, "ERR_NOT_FOUND", "This notification does not exist.");
  return { isRead: true };
}

export async function markAllRead(user: User) {
  const { modifiedCount } = await notifications.updateMany(
    { userId: user._id, isRead: false },
    { $set: { isRead: true } },
  );
  return { updated: modifiedCount };
}
