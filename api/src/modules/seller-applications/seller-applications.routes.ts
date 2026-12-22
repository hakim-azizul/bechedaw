import { Router } from "express";
import { requireRole, requireUser } from "../../middleware/auth.js";
import * as controller from "./seller-applications.controller.js";

export const sellerApplicationsRoutes = Router();

const applicant = [requireUser, requireRole("user", "seller")];
const adminOnly = [requireUser, requireRole("admin")];

sellerApplicationsRoutes.post("/", ...applicant, controller.apply);
sellerApplicationsRoutes.get("/me", ...applicant, controller.mine);
sellerApplicationsRoutes.post("/:id/reapply", ...applicant, controller.reapply);
sellerApplicationsRoutes.post("/:id/document", ...applicant, controller.attachDocument);
sellerApplicationsRoutes.get("/", ...adminOnly, controller.list);
sellerApplicationsRoutes.post("/:id/approve", ...adminOnly, controller.approve);
sellerApplicationsRoutes.post("/:id/reject", ...adminOnly, controller.reject);
