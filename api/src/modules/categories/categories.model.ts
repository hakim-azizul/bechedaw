import type { ObjectId } from "mongodb";
import { db } from "../../config/mongo.js";

// Fields are defined in docs/database/collections/categories.md.
export type Category = {
  _id: ObjectId;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  isActive: boolean;
  createdAt: Date;
};

export const categories = db.collection<Category>("categories");
