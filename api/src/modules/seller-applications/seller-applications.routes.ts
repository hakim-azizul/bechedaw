import { Router } from "express";
import { requireRole, requireUser } from "../../middleware/auth.js";
import { parseId, validate } from "../../middleware/validate.js";
import * as service from "./seller-applications.service.js";
import {
  applySchema,
  attachDocumentSchema,
  listByStatusSchema,
  rejectSchema,
} from "./seller-applications.validation.js";

export const sellerApplicationsRoutes = Router();

const applicant = [requireUser, requireRole("user", "seller")];
const adminOnly = [requireUser, requireRole("admin")];

sellerApplicationsRoutes.post("/", ...applicant, async (req, res) => {
  const input = validate(applySchema, req.body);
  res.status(201).json({ success: true, data: await service.apply(req.user!, input) });
});

sellerApplicationsRoutes.get("/me", ...applicant, async (req, res) => {
  res.json({ success: true, data: await service.getMine(req.user!) });
});

sellerApplicationsRoutes.post("/:id/reapply", ...applicant, async (req, res) => {
  const input = validate(applySchema, req.body);
  const data = await service.reapply(parseId(req.params.id), req.user!, input);
  res.status(201).json({ success: true, data });
});

sellerApplicationsRoutes.post("/:id/document", ...applicant, async (req, res) => {
  const { publicId } = validate(attachDocumentSchema, req.body);
  const data = await service.attachDocument(parseId(req.params.id), req.user!, publicId);
  res.json({ success: true, data });
});

sellerApplicationsRoutes.get("/", ...adminOnly, async (req, res) => {
  const query = validate(listByStatusSchema, req.query);
  res.json({ success: true, ...(await service.listApplications(query)) });
});

sellerApplicationsRoutes.post("/:id/approve", ...adminOnly, async (req, res) => {
  res.json({ success: true, data: await service.approve(parseId(req.params.id), req.user!) });
});

sellerApplicationsRoutes.post("/:id/reject", ...adminOnly, async (req, res) => {
  const { reason } = validate(rejectSchema, req.body);
  res.json({ success: true, data: await service.reject(parseId(req.params.id), req.user!, reason) });
});
