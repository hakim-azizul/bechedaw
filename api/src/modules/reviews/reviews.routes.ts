import { Router } from "express";
import { requireRole, requireUser } from "../../middleware/auth.js";
import { pageSchema } from "../../middleware/pagination.js";
import { parseId, validate } from "../../middleware/validate.js";
import * as service from "./reviews.service.js";
import { adminReviewsSchema, createReviewSchema, myReviewsSchema } from "./reviews.validation.js";

export const reviewsRoutes = Router();

// Every seller can buy and review too, approved or not (Q-84).
const buyerOnly = [requireUser, requireRole("user", "seller")];
const adminOnly = [requireUser, requireRole("admin")];

reviewsRoutes.post("/", ...buyerOnly, async (req, res) => {
  const input = validate(createReviewSchema, req.body);
  res.status(201).json({ success: true, data: await service.createReview(req.user!, input) });
});

reviewsRoutes.get("/mine", ...buyerOnly, async (req, res) => {
  const query = validate(myReviewsSchema, req.query);
  res.json({ success: true, ...(await service.listMyReviews(req.user!, query)) });
});

reviewsRoutes.get("/testimonials", async (_req, res) => {
  res.json({ success: true, data: await service.listTestimonials() });
});

reviewsRoutes.get("/seller/:sellerId", async (req, res) => {
  const query = validate(pageSchema, req.query);
  res.json({ success: true, ...(await service.listSellerReviews(parseId(req.params.sellerId), query)) });
});

reviewsRoutes.get("/", ...adminOnly, async (req, res) => {
  const query = validate(adminReviewsSchema, req.query);
  res.json({ success: true, ...(await service.searchReviews(query)) });
});

reviewsRoutes.delete("/:id", ...adminOnly, async (req, res) => {
  await service.removeReview(parseId(req.params.id));
  res.json({ success: true, data: { removed: true } });
});
