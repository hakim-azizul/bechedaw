import type { Request, Response } from "express";
import { pageSchema } from "../../middleware/pagination.js";
import { parseId, validate } from "../../middleware/validate.js";
import * as service from "./reviews.service.js";
import { adminReviewsSchema, createReviewSchema, myReviewsSchema } from "./reviews.validation.js";

export async function create(req: Request, res: Response) {
  const input = validate(createReviewSchema, req.body);
  res.status(201).json({ success: true, data: await service.createReview(req.user!, input) });
}

export async function mine(req: Request, res: Response) {
  const query = validate(myReviewsSchema, req.query);
  res.json({ success: true, ...(await service.listMyReviews(req.user!, query)) });
}

export async function testimonials(_req: Request, res: Response) {
  res.json({ success: true, data: await service.listTestimonials() });
}

export async function forSeller(req: Request, res: Response) {
  const query = validate(pageSchema, req.query);
  res.json({ success: true, ...(await service.listSellerReviews(parseId(req.params.sellerId), query)) });
}

export async function search(req: Request, res: Response) {
  const query = validate(adminReviewsSchema, req.query);
  res.json({ success: true, ...(await service.searchReviews(query)) });
}

export async function remove(req: Request, res: Response) {
  await service.removeReview(parseId(req.params.id));
  res.json({ success: true, data: { removed: true } });
}
