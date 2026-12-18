import type { ObjectId } from "mongodb";
import { db } from "../../config/mongo.js";

export type Role = "user" | "seller" | "admin";

// Fields are defined in docs/database/collections/users.md.
export type User = {
  _id: ObjectId;
  name: string;
  email: string;
  emailVerified: boolean;
  profileImage?: string | null; // missing until the first upload
  phone: string | null;
  address: string | null;
  role: Role;
  sellerStatus: "pending" | "approved" | "rejected" | null;
  businessName: string | null;
  businessDescription: string | null;
  isBanned: boolean;
  banReason: string | null;
  bannedAt: Date | null;
  wishlist: ObjectId[];
  createdAt: Date;
  updatedAt: Date;
};

export const users = db.collection<User>("users");
