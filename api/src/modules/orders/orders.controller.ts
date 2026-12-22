import type { Request, Response } from "express";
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

export async function startCheckout(req: Request, res: Response) {
  const input = validate(checkoutSchema, req.body);
  await rateLimit("checkout", String(req.user!._id));
  const { isNew, ...data } = await checkout(req.user!, input);
  res.status(isNew ? 201 : 200).json({ success: true, data });
}

export async function search(req: Request, res: Response) {
  const query = validate(adminOrdersSchema, req.query);
  res.json({ success: true, ...(await service.searchOrders(query)) });
}

export async function purchases(req: Request, res: Response) {
  const query = validate(orderListSchema, req.query);
  res.json({ success: true, ...(await service.listPurchases(req.user!, query)) });
}

export async function sales(req: Request, res: Response) {
  const query = validate(orderListSchema, req.query);
  res.json({ success: true, ...(await service.listSales(req.user!, query)) });
}

export async function getOne(req: Request, res: Response) {
  res.json({ success: true, data: await service.getOrder(parseId(req.params.id), req.user!) });
}

export async function receipt(req: Request, res: Response) {
  res.json({ success: true, data: await getReceipt(parseId(req.params.id), req.user!) });
}

export async function cancel(req: Request, res: Response) {
  res.json({ success: true, data: await service.cancelMyOrder(parseId(req.params.id), req.user!) });
}

export async function leavePayment(req: Request, res: Response) {
  res.json({ success: true, data: await service.leavePayment(parseId(req.params.id), req.user!) });
}

export async function markShipped(req: Request, res: Response) {
  res.json({ success: true, data: await service.markShipped(parseId(req.params.id), req.user!) });
}

export async function markDelivered(req: Request, res: Response) {
  res.json({ success: true, data: await service.markDelivered(parseId(req.params.id), req.user!) });
}

export async function refundRequest(req: Request, res: Response) {
  const { reason } = validate(refundRequestSchema, req.body);
  res.status(201).json({ success: true, data: await requestRefund(parseId(req.params.id), req.user!, reason) });
}

export async function refundDecision(req: Request, res: Response) {
  const input = validate(refundDecisionSchema, req.body);
  res.json({ success: true, data: await decideRefund(parseId(req.params.id), req.user!, input) });
}
