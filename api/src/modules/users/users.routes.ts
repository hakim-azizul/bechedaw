import { Router } from "express";
import { requireRole, requireUser } from "../../middleware/auth.js";
import * as controller from "./users.controller.js";

export const usersRoutes = Router();

usersRoutes.get("/me", requireUser, controller.me);
usersRoutes.patch("/me", requireUser, controller.updateMe);

// Everything below is only for admins.
usersRoutes.use(requireUser, requireRole("admin"));

usersRoutes.get("/", controller.list);
usersRoutes.get("/:id", controller.getOne);
usersRoutes.post("/:id/ban", controller.ban);
usersRoutes.post("/:id/unban", controller.unban);
usersRoutes.post("/:id/promote", controller.promoteToSeller);
