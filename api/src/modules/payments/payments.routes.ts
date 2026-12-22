import { Router } from "express";
import { requireRole, requireUser } from "../../middleware/auth.js";
import * as controller from "./payments.controller.js";

export const paymentsRoutes = Router();

paymentsRoutes.post("/retry", requireUser, requireRole("user", "seller"), controller.retry);
paymentsRoutes.get("/history", requireUser, controller.history);
paymentsRoutes.post("/:id/refund/retry", requireUser, requireRole("admin"), controller.refundRetry);
paymentsRoutes.get("/callback", controller.callback);
paymentsRoutes.post("/webhook", controller.webhook);
