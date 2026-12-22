import { Router } from "express";
import { requireApprovedSeller, requireRole, requireUser } from "../../middleware/auth.js";
import * as controller from "./orders.controller.js";

export const ordersRoutes = Router();

// Every seller can buy too, approved or not (Q-84).
const buyerOnly = [requireUser, requireRole("user", "seller")];

ordersRoutes.post("/checkout", ...buyerOnly, controller.startCheckout);
ordersRoutes.get("/", requireUser, requireRole("admin"), controller.search);
ordersRoutes.get("/mine", ...buyerOnly, controller.purchases);
ordersRoutes.get("/sales", requireUser, requireApprovedSeller, controller.sales);
// After /mine and /sales, because ":id" would match those words too.
ordersRoutes.get("/:id", requireUser, controller.getOne);
ordersRoutes.get("/:id/receipt", requireUser, controller.receipt);
ordersRoutes.post("/:id/cancel", ...buyerOnly, controller.cancel);
ordersRoutes.post("/:id/leave-payment", ...buyerOnly, controller.leavePayment);
ordersRoutes.post("/:id/mark-shipped", requireUser, requireRole("seller"), controller.markShipped);
ordersRoutes.post("/:id/mark-delivered", ...buyerOnly, controller.markDelivered);
ordersRoutes.post("/:id/refund-request", ...buyerOnly, controller.refundRequest);
ordersRoutes.post("/:id/refund-decision", requireUser, requireRole("admin"), controller.refundDecision);
