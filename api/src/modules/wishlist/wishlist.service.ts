import type { ObjectId } from "mongodb";
import { HttpError } from "../../middleware/errors.js";
import { listings } from "../listings/listings.model.js";
import { findPage, sortBy, visible } from "../listings/listings.service.js";
import { users, type User } from "../users/users.model.js";
import type { WishlistInput } from "./wishlist.validation.js";

// What the wishlist page shows. Its count uses the same filter, so the two always agree (Q-112).
const shown = (wishlist: ObjectId[]) => ({ _id: { $in: wishlist }, sellerIsBanned: false, deletedAt: null });

export function countWishlist(wishlist: ObjectId[]) {
  return listings.countDocuments(shown(wishlist));
}

// Saved listings, newest listing first unless another sort is chosen. One that is waiting for approval or was rejected is not public,
// so only its id and status are sent; the page shows it as no longer available (Q-80).
export async function listWishlist(user: User, { sort, ...page }: WishlistInput) {
  const { data, meta } = await findPage(shown(user.wishlist), sortBy[sort], page);
  return {
    data: data.map((card) =>
      card.status === "approved" || card.status === "sold" ? card : { _id: card._id, status: card.status },
    ),
    meta,
  };
}

export async function addToWishlist(user: User, listingId: ObjectId) {
  if (!(await listings.findOne({ _id: listingId, ...visible }, { projection: { _id: 1 } }))) {
    throw new HttpError(404, "ERR_NOT_FOUND", "This listing does not exist.");
  }
  // $addToSet does nothing when the id is already there.
  const wishlist = await save(user, { $addToSet: { wishlist: listingId } });
  return { wishlist, count: await countWishlist(wishlist) };
}

// Also works for a listing that is gone by now, or that was never saved.
export async function removeFromWishlist(user: User, listingId: ObjectId) {
  const wishlist = await save(user, { $pull: { wishlist: listingId } });
  return { removed: true, count: await countWishlist(wishlist) };
}

async function save(user: User, change: { $addToSet: { wishlist: ObjectId } } | { $pull: { wishlist: ObjectId } }) {
  const updated = await users.findOneAndUpdate({ _id: user._id }, change, { returnDocument: "after" });
  return updated?.wishlist ?? [];
}
