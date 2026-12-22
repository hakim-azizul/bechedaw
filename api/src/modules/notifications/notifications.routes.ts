import { Router } from "express";
import { requireUser } from "../../middleware/auth.js";
import * as controller from "./notifications.controller.js";

export const notificationsRoutes = Router();

notificationsRoutes.use(requireUser);

notificationsRoutes.get("/", controller.list);
notificationsRoutes.get("/unread-count", controller.unreadCount);
notificationsRoutes.post("/read-all", controller.readAll);
notificationsRoutes.post("/:id/read", controller.read);
