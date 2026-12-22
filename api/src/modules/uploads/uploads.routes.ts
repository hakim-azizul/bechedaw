import { Router } from "express";
import { requireRole, requireUser } from "../../middleware/auth.js";
import * as controller from "./uploads.controller.js";

export const uploadsRoutes = Router();

uploadsRoutes.post("/sign", requireUser, controller.sign);
uploadsRoutes.get("/document/:id", requireUser, requireRole("admin"), controller.document);
