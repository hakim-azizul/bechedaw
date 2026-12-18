import { MongoServerError, ObjectId } from "mongodb";
import { db } from "../../config/mongo.js";
import { HttpError } from "../../middleware/errors.js";
import { verifyImage } from "../uploads/uploads.service.js";
import { categories } from "./categories.model.js";
import type { CreateCategoryInput, UpdateCategoryInput } from "./categories.validation.js";

const notFound = () => new HttpError(404, "ERR_NOT_FOUND", "This category does not exist.");
const nameTaken = () =>
  new HttpError(409, "ERR_CATEGORY_EXISTS", "A category with this name already exists.");

// True when MongoDB refused a write because of the unique index on this field.
const isDuplicate = (err: unknown, field: string) =>
  err instanceof MongoServerError && err.code === 11000 && field in err.keyPattern;

export function listCategories(activeOnly: boolean) {
  return categories
    .find(activeOnly ? { isActive: true } : {})
    .sort({ name: 1 })
    .collation({ locale: "en", strength: 2 }) // sorts "apple" before "Zoo"
    .toArray();
}

export async function getCategory(slug: string) {
  const category = await categories.findOne({ slug, isActive: true });
  if (!category) throw notFound();
  return category;
}

export async function createCategory(input: CreateCategoryInput) {
  const image = input.image && (await verifyImage("category-image", input.image, "image"));
  const category = { _id: new ObjectId(), ...input, image, createdAt: new Date() };

  // "Home & Garden" becomes home-garden. A taken slug gets a number: home-garden-2.
  const slug = slugify(input.name);
  for (let number = 1; ; number++) {
    const created = { ...category, slug: number === 1 ? slug : `${slug}-${number}` };
    try {
      await categories.insertOne(created);
      return created;
    } catch (err) {
      if (isDuplicate(err, "name")) throw nameTaken();
      if (!isDuplicate(err, "slug")) throw err;
    }
  }
}

// The slug stays the same when the name changes, so links to the category keep working.
export async function updateCategory(_id: ObjectId, input: UpdateCategoryInput) {
  const changes = { ...input };
  if (input.image) changes.image = await verifyImage("category-image", input.image, "image");

  const category = await categories
    .findOneAndUpdate({ _id }, { $set: changes }, { returnDocument: "after" })
    .catch((err) => {
      throw isDuplicate(err, "name") ? nameTaken() : err;
    });
  if (!category) throw notFound();
  return category;
}

export async function deleteCategory(_id: ObjectId) {
  if (await db.collection("listings").findOne({ categoryId: _id })) {
    throw new HttpError(
      409,
      "ERR_CATEGORY_HAS_LISTINGS",
      "This category has listings, so it cannot be deleted. You can deactivate it instead.",
    );
  }
  const { deletedCount } = await categories.deleteOne({ _id });
  if (!deletedCount) throw notFound();
}

// Letters with accents lose the accent. A name without any a-z or 0-9 becomes "category".
function slugify(name: string) {
  const slug = name
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return slug || "category";
}
