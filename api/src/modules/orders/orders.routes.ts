import { Router } from "express";
import { requireApprovedSeller, requireRole, requireUser } from "../../middleware/auth.js";
import { rateLimit } from "../../middleware/rateLimit.js";
import { parseId, validate } from "../../middleware/validate.js";
import { getReceipt } from "../payments/history.service.js";
import { checkout } from "./checkout.service.js";
import * as service from "./orders.service.js";
import {
  adminOrdersSchema,
  checkoutSchema,
  orderListSchema,
  refundDecisionSchema,
  refundRequestSchema,
} from "./orders.validation.js";
import { decideRefund, requestRefund } from "./refund-request.service.js";

export const ordersRoutes = Router();

// Every seller can buy too, approved or not (Q-84).
const buyerOnly = [requireUser, requireRole("user", "seller")];

ordersRoutes.post("/checkout", ...buyerOnly, async (req, res) => {
  const input = validate(checkoutSchema, req.body);
  await rateLimit("checkout", String(req.user!._id));
  const { isNew, ...data } = await checkout(req.user!, input);
  res.status(isNew ? 201 : 200).json({ success: true, data });
});

ordersRoutes.get("/", requireUser, requireRole("admin"), async (req, res) => {
  const query = validate(adminOrdersSchema, req.query);
  res.json({ success: true, ...(await service.searchOrders(query)) });
});

ordersRoutes.get("/mine", ...buyerOnly, async (req, res) => {
  const query = validate(orderListSchema, req.query);
  res.json({ success: true, ...(await service.listPurchases(req.user!, query)) });
});

ordersRoutes.get("/sales", requireUser, requireApprovedSeller, async (req, res) => {
  const query = validate(orderListSchema, req.query);
  res.json({ success: true, ...(await service.listSales(req.user!, query)) });
});

// After /mine and /sales, because ":id" would match those words too.
ordersRoutes.get("/:id", requireUser, async (req, res) => {
  res.json({ success: true, data: await service.getOrder(parseId(req.params.id), req.user!) });
});

ordersRoutes.get("/:id/receipt", requireUser, async (req, res) => {
  res.json({ success: true, data: await getReceipt(parseId(req.params.id), req.user!) });
});

ordersRoutes.post("/:id/cancel", ...buyerOnly, async (req, res) => {
  res.json({ success: true, data: await service.cancelMyOrder(parseId(req.params.id), req.user!) });
});

ordersRoutes.post("/:id/leave-payment", ...buyerOnly, async (req, res) => {
  res.json({ success: true, data: await service.leavePayment(parseId(req.params.id), req.user!) });
});

ordersRoutes.post("/:id/mark-shipped", requireUser, requireRole("seller"), async (req, res) => {
  res.json({ success: true, data: await service.markShipped(parseId(req.params.id), req.user!) });
});

ordersRoutes.post("/:id/mark-delivered", ...buyerOnly, async (req, res) => {
  res.json({ success: true, data: await service.markDelivered(parseId(req.params.id), req.user!) });
});

ordersRoutes.post("/:id/refund-request", ...buyerOnly, async (req, res) => {
  const { reason } = validate(refundRequestSchema, req.body);
  res.status(201).json({ success: true, data: await requestRefund(parseId(req.params.id), req.user!, reason) });
});

ordersRoutes.post("/:id/refund-decision", requireUser, requireRole("admin"), async (req, res) => {
  const input = validate(refundDecisionSchema, req.body);
  res.json({ success: true, data: await decideRefund(parseId(req.params.id), req.user!, input) });
});
