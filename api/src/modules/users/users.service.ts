import { HttpError } from "../../middleware/errors.js";
import { verifyImage } from "../uploads/uploads.service.js";
import { countWishlist } from "../wishlist/wishlist.service.js";
import { users, type User } from "./users.model.js";
import type { UpdateProfileInput } from "./users.validation.js";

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
