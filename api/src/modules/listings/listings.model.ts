import type { ObjectId } from "mongodb";
import { db } from "../../config/mongo.js";

// Values are defined in docs/domain/state-machines.md.
export const CONDITIONS = ["new", "like-new", "used", "refurbished"] as const;
export const LISTING_STATUSES = ["pending", "approved", "rejected", "sold"] as const;

// Fields are defined in docs/database/collections/listings.md.
export type Listing = {
  _id: ObjectId;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: ObjectId;
  condition: (typeof CONDITIONS)[number];
  location: string;
  sellerId: ObjectId;
  status: (typeof LISTING_STATUSES)[number];
  isFeatured: boolean;
  views: number;
  createdAt: Date;
  updatedAt: Date;
  reservedBy: ObjectId | null;
  reservedUntil: Date | null;
  deletedAt: Date | null;
  rejectionReason: string | null;
  sellerIsBanned: boolean;
};

export const listings = db.collection<Listing>("listings");
