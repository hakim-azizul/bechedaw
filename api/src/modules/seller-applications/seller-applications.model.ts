import { ObjectId } from "mongodb";
import { db } from "../../config/mongo.js";

export const APPLICATION_STATUSES = ["pending", "approved", "rejected"] as const;

// Fields are defined in docs/database/collections/seller-applications.md.
export type SellerApplication = {
  _id: ObjectId;
  userId: ObjectId;
  businessName: string;
  businessDescription: string | null;
  nidOrDocument: string | null; // name of the private file; admins open it with API-UPLOAD-02
  status: (typeof APPLICATION_STATUSES)[number];
  reviewedBy: ObjectId | null;
  reviewedAt: Date | null;
  createdAt: Date;
  rejectionReason: string | null;
};

export const applications = db.collection<SellerApplication>("sellerApplications");

// A new pending application. `fields` adds to or replaces the defaults.
export function newApplication(
  fields: Pick<SellerApplication, "userId" | "businessName"> & Partial<SellerApplication>,
): SellerApplication {
  return {
    _id: new ObjectId(),
    businessDescription: null,
    nidOrDocument: null,
    status: "pending",
    reviewedBy: null,
    reviewedAt: null,
    createdAt: new Date(),
    rejectionReason: null,
    ...fields,
  };
}
