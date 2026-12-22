import type { Request, Response } from "express";
import { parseId, validate } from "../../middleware/validate.js";
import * as service from "./seller-applications.service.js";
import {
  applySchema,
  attachDocumentSchema,
  listByStatusSchema,
  rejectSchema,
} from "./seller-applications.validation.js";

export async function apply(req: Request, res: Response) {
  const input = validate(applySchema, req.body);
  res.status(201).json({ success: true, data: await service.apply(req.user!, input) });
}

export async function mine(req: Request, res: Response) {
  res.json({ success: true, data: await service.getMine(req.user!) });
}

export async function reapply(req: Request, res: Response) {
  const input = validate(applySchema, req.body);
  const data = await service.reapply(parseId(req.params.id), req.user!, input);
  res.status(201).json({ success: true, data });
}

export async function attachDocument(req: Request, res: Response) {
  const { publicId } = validate(attachDocumentSchema, req.body);
  const data = await service.attachDocument(parseId(req.params.id), req.user!, publicId);
  res.json({ success: true, data });
}

export async function list(req: Request, res: Response) {
  const query = validate(listByStatusSchema, req.query);
  res.json({ success: true, ...(await service.listApplications(query)) });
}

export async function approve(req: Request, res: Response) {
  res.json({ success: true, data: await service.approve(parseId(req.params.id), req.user!) });
}

export async function reject(req: Request, res: Response) {
  const { reason } = validate(rejectSchema, req.body);
  res.json({ success: true, data: await service.reject(parseId(req.params.id), req.user!, reason) });
}
