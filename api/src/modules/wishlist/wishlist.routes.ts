import { Router } from "express";
import { requireRole, requireUser } from "../../middleware/auth.js";
import * as controller from "./wishlist.controller.js";

export const wishlistRoutes = Router();

// Every seller can save listings too, approved or not (Q-84).
wishlistRoutes.use(requireUser, requireRole("user", "seller"));

wishlistRoutes.get("/", controller.list);
wishlistRoutes.post("/:listingId", controller.add);
wishlistRoutes.delete("/:listingId", controller.remove);
