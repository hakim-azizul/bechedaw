import { Router } from "express";
import { requireUser } from "../../middleware/auth.js";
import { parseId, validate } from "../../middleware/validate.js";
import * as service from "./notifications.service.js";
import { notificationsSchema } from "./notifications.validation.js";

export const notificationsRoutes = Router();

notificationsRoutes.use(requireUser);

notificationsRoutes.get("/", async (req, res) => {
  const query = validate(notificationsSchema, req.query);
  res.json({ success: true, ...(await service.listNotifications(req.user!, query)) });
});

notificationsRoutes.get("/unread-count", async (req, res) => {
  res.json({ success: true, data: await service.countUnread(req.user!) });
});

notificationsRoutes.post("/read-all", async (req, res) => {
  res.json({ success: true, data: await service.markAllRead(req.user!) });
});

notificationsRoutes.post("/:id/read", async (req, res) => {
  res.json({ success: true, data: await service.markRead(parseId(req.params.id), req.user!) });
});
