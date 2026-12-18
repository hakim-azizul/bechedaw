import { Router } from "express";
import { requireUser } from "../../middleware/auth.js";
import type { User } from "./users.model.js";

export const usersRoutes = Router();

usersRoutes.get("/me", requireUser, (req, res) => {
  res.json({ success: true, data: toProfile(req.user!) });
});

// Lists every returned field by name, so a new database field is never exposed by accident.
function toProfile(user: User) {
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
    wishlistCount: user.wishlist.length,
  };
}
