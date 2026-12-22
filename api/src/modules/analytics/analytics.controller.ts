import type { Request, Response } from "express";
import { validate } from "../../middleware/validate.js";
import * as service from "./analytics.service.js";
import { trendSchema } from "./analytics.validation.js";

export async function buyerOverview(req: Request, res: Response) {
  res.json({ success: true, data: await service.getBuyerOverview(req.user!) });
}

export async function sellerOverview(req: Request, res: Response) {
  res.json({ success: true, data: await service.getSellerOverview(req.user!) });
}

export async function sellerRevenueTrend(req: Request, res: Response) {
  const { months } = validate(trendSchema, req.query);
  res.json({ success: true, data: await service.getSellerRevenueTrend(req.user!, months) });
}

export async function adminOverview(_req: Request, res: Response) {
  res.json({ success: true, data: await service.getAdminOverview() });
}

export async function popularCategories(_req: Request, res: Response) {
  res.json({ success: true, data: await service.getPopularCategories() });
}

export async function applicationStats(_req: Request, res: Response) {
  res.json({ success: true, data: await service.getApplicationStats() });
}
