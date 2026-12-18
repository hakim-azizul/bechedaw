import { ObjectId, type ClientSession } from "mongodb";
import { db } from "../../config/mongo.js";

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
