import { Router } from "express";
import { requireRole, requireUser } from "../../middleware/auth.js";
import { parseId, validate } from "../../middleware/validate.js";
import * as service from "./wishlist.service.js";
import { wishlistSchema } from "./wishlist.validation.js";

export const wishlistRoutes = Router();

// Every seller can save listings too, approved or not (Q-84).
wishlistRoutes.use(requireUser, requireRole("user", "seller"));

wishlistRoutes.get("/", async (req, res) => {
  const query = validate(wishlistSchema, req.query);
  res.json({ success: true, ...(await service.listWishlist(req.user!, query)) });
});

wishlistRoutes.post("/:listingId", async (req, res) => {
  res.json({ success: true, data: await service.addToWishlist(req.user!, parseId(req.params.listingId)) });
});

wishlistRoutes.delete("/:listingId", async (req, res) => {
  res.json({ success: true, data: await service.removeFromWishlist(req.user!, parseId(req.params.listingId)) });
});
