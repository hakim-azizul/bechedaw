import type { Request, Response } from "express";
import { parseId, validate } from "../../middleware/validate.js";
import { promote } from "../seller-applications/seller-applications.service.js";
import { rejectSchema } from "../seller-applications/seller-applications.validation.js";
import * as service from "./users.service.js";
import { updateProfileSchema, usersSchema } from "./users.validation.js";

export async function me(req: Request, res: Response) {
  res.json({ success: true, data: await service.toProfile(req.user!) });
}

export async function updateMe(req: Request, res: Response) {
  const input = validate(updateProfileSchema, req.body);
  res.json({ success: true, data: await service.updateProfile(req.user!, input) });
}

export async function list(req: Request, res: Response) {
  const query = validate(usersSchema, req.query);
  res.json({ success: true, ...(await service.listUsers(query)) });
}

export async function getOne(req: Request, res: Response) {
  res.json({ success: true, data: await service.getUserWithOrders(parseId(req.params.id)) });
}

export async function ban(req: Request, res: Response) {
  const { reason } = validate(rejectSchema, req.body);
  res.json({ success: true, data: await service.banUser(parseId(req.params.id), reason, req.user!) });
}

export async function unban(req: Request, res: Response) {
  res.json({ success: true, data: await service.unbanUser(parseId(req.params.id)) });
}

export async function promoteToSeller(req: Request, res: Response) {
  res.json({ success: true, data: await promote(parseId(req.params.id), req.user!) });
}
