export type Notification = {
  _id: string;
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
  relatedId: string | null;
  createdAt: string;
};
