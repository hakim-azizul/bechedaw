import { Router } from "express";
import { requireRole, requireUser } from "../../middleware/auth.js";
import * as controller from "./admin.controller.js";

export const adminRoutes = Router();

adminRoutes.use(requireUser, requireRole("admin"));

adminRoutes.get("/sellers", controller.sellers);
adminRoutes.get("/listings", controller.listings);
adminRoutes.get("/transactions", controller.transactions);
adminRoutes.get("/refunds/needs-attention", controller.failedRefunds);
