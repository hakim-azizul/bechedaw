import type { Request, Response } from "express";
import { parseId, validate } from "../../middleware/validate.js";
import * as service from "./notifications.service.js";
import { notificationsSchema } from "./notifications.validation.js";

export async function list(req: Request, res: Response) {
  const query = validate(notificationsSchema, req.query);
  res.json({ success: true, ...(await service.listNotifications(req.user!, query)) });
}

export async function unreadCount(req: Request, res: Response) {
  res.json({ success: true, data: await service.countUnread(req.user!) });
}

export async function readAll(req: Request, res: Response) {
  res.json({ success: true, data: await service.markAllRead(req.user!) });
}

export async function read(req: Request, res: Response) {
  res.json({ success: true, data: await service.markRead(parseId(req.params.id), req.user!) });
}
