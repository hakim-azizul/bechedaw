import { Router } from "express";
import { requireApprovedSeller, requireRole, requireUser } from "../../middleware/auth.js";
import * as controller from "./analytics.controller.js";

export const analyticsRoutes = Router();

analyticsRoutes.use(requireUser);
analyticsRoutes.use("/seller", requireApprovedSeller);
analyticsRoutes.use("/admin", requireRole("admin"));

// Every seller can buy too, approved or not (Q-84).
analyticsRoutes.get("/user/overview", requireRole("user", "seller"), controller.buyerOverview);
analyticsRoutes.get("/seller/overview", controller.sellerOverview);
analyticsRoutes.get("/seller/revenue-trends", controller.sellerRevenueTrend);
analyticsRoutes.get("/admin/overview", controller.adminOverview);
analyticsRoutes.get("/admin/categories", controller.popularCategories);
analyticsRoutes.get("/admin/applications", controller.applicationStats);
