import { Router } from "express";
import { requireApprovedSeller, requireRole, requireUser } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import * as service from "./analytics.service.js";
import { trendSchema } from "./analytics.validation.js";

export const analyticsRoutes = Router();

analyticsRoutes.use(requireUser);
analyticsRoutes.use("/seller", requireApprovedSeller);
analyticsRoutes.use("/admin", requireRole("admin"));

// Every seller can buy too, approved or not (Q-84).
analyticsRoutes.get("/user/overview", requireRole("user", "seller"), async (req, res) => {
  res.json({ success: true, data: await service.getBuyerOverview(req.user!) });
});

analyticsRoutes.get("/seller/overview", async (req, res) => {
  res.json({ success: true, data: await service.getSellerOverview(req.user!) });
});

analyticsRoutes.get("/seller/revenue-trends", async (req, res) => {
  const { months } = validate(trendSchema, req.query);
  res.json({ success: true, data: await service.getSellerRevenueTrend(req.user!, months) });
});

analyticsRoutes.get("/admin/overview", async (_req, res) => {
  res.json({ success: true, data: await service.getAdminOverview() });
});

analyticsRoutes.get("/admin/categories", async (_req, res) => {
  res.json({ success: true, data: await service.getPopularCategories() });
});

analyticsRoutes.get("/admin/applications", async (_req, res) => {
  res.json({ success: true, data: await service.getApplicationStats() });
});
