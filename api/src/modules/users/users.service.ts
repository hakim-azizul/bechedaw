import type { ObjectId } from "mongodb";
import { db, inTransaction } from "../../config/mongo.js";
import { contains } from "../../db/contains.js";
import { HttpError } from "../../middleware/errors.js";
import { pageMeta, sortOrder } from "../../middleware/pagination.js";
import { listings } from "../listings/listings.model.js";
import { cancelOrdersOf, cancelPurchasesOf, searchOrders } from "../orders/orders.service.js";
import { verifyImage } from "../uploads/uploads.service.js";
import { countWishlist } from "../wishlist/wishlist.service.js";
import { users, type User } from "./users.model.js";
import type { UpdateProfileInput, UsersInput } from "./users.validation.js";

// Lists every returned field by name, so a new database field is never exposed by accident.
export async function toProfile(user: User) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    profileImage: user.profileImage ?? null,
    phone: user.phone,
    address: user.address,
    role: user.role,
    sellerStatus: user.sellerStatus,
    businessName: user.businessName,
    businessDescription: user.businessDescription,
    wishlistCount: await countWishlist(user.wishlist),
  };
}

export async function updateProfile(user: User, input: UpdateProfileInput) {
  if (user.role !== "seller" && ("businessName" in input || "businessDescription" in input)) {
    throw new HttpError(403, "ERR_ROLE_FORBIDDEN", "Only sellers have business details.");
  }

  const changes = { ...input, updatedAt: new Date() };
  if (input.profileImage) {
    changes.profileImage = await verifyImage("profile-image", input.profileImage, "profileImage");
  }

  const updated = await users.findOneAndUpdate(
    { _id: user._id },
    { $set: changes },
    { returnDocument: "after" },
  );
  if (!updated) throw new HttpError(404, "ERR_NOT_FOUND", "This account no longer exists.");
  return toProfile(updated);
}

// What an admin sees of an account.
const summary = {
  name: 1,
  email: 1,
  profileImage: 1,
  phone: 1,
  address: 1,
  role: 1,
  sellerStatus: 1,
  isBanned: 1,
  banReason: 1,
  bannedAt: 1,
  createdAt: 1,
} as const;

// Buyer accounts, newest first unless another sort is chosen. Sellers have their own list (API-ADMIN-02).
export async function listUsers({ q, sort, page, limit }: UsersInput) {
  const filter = { role: "user" as const, ...(q && { $or: [{ name: contains(q) }, { email: contains(q) }] }) };
  const [data, total] = await Promise.all([
    users
      .find(filter, { projection: summary })
      .sort(sortOrder(sort))
      .collation({ locale: "en" }) // names sort A to Z without minding capital letters
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray(),
    users.countDocuments(filter),
  ]);
  return { data, meta: pageMeta({ page, limit }, total) };
}

// One account with the newest 50 orders that it placed.
export async function getUserWithOrders(_id: ObjectId) {
  const user = await users.findOne({ _id }, { projection: summary });
  if (!user) throw notFound();
  const { data } = await searchOrders({ buyerId: _id, sort: "newest", page: 1, limit: 50 });
  return { user, orders: data };
}

// Banning someone again is harmless and repeats the cleanup, for example after Stripe failed.
export async function banUser(_id: ObjectId, reason: string, admin: User) {
  const ban = { isBanned: true, banReason: reason, bannedAt: new Date() };
  await setBan(_id, ban);

  // After the transaction, because Stripe is slow and cannot be rolled back (Q-66). A token that was
  // given out before stops working too: requireUser reads isBanned on every request.
  await db.collection("session").deleteMany({ userId: _id });
  await Promise.all([cancelOrdersOf({ sellerId: _id }, admin), cancelPurchasesOf(_id, admin)]);
  return ban;
}

export async function unbanUser(_id: ObjectId) {
  await setBan(_id, { isBanned: false, banReason: null, bannedAt: null });
  return { isBanned: false };
}

// The listings carry a copy of isBanned, so the public search only has to read listings.
async function setBan(_id: ObjectId, ban: Pick<User, "isBanned" | "banReason" | "bannedAt">) {
  const updatedAt = new Date();
  await inTransaction(async (session) => {
    const { matchedCount } = await users.updateOne(
      { _id, role: { $ne: "admin" } },
      { $set: { ...ban, updatedAt } },
      { session },
    );
    if (!matchedCount) {
      if (!(await users.findOne({ _id }, { session }))) throw notFound();
      throw new HttpError(403, "ERR_ADMIN_PROTECTED", "An admin cannot be banned.");
    }
    await listings.updateMany({ sellerId: _id }, { $set: { sellerIsBanned: ban.isBanned } }, { session });
  });
}

const notFound = () => new HttpError(404, "ERR_NOT_FOUND", "This user does not exist.");
