import { Router } from "express";
import { requireRole, requireUser } from "../../middleware/auth.js";
import * as controller from "./reviews.controller.js";

export const reviewsRoutes = Router();

// Every seller can buy and review too, approved or not (Q-84).
const buyerOnly = [requireUser, requireRole("user", "seller")];
const adminOnly = [requireUser, requireRole("admin")];

reviewsRoutes.post("/", ...buyerOnly, controller.create);
reviewsRoutes.get("/mine", ...buyerOnly, controller.mine);
reviewsRoutes.get("/testimonials", controller.testimonials);
reviewsRoutes.get("/seller/:sellerId", controller.forSeller);
reviewsRoutes.get("/", ...adminOnly, controller.search);
reviewsRoutes.delete("/:id", ...adminOnly, controller.remove);
