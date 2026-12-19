import { Router } from "express";
import { requireRole, requireUser } from "../../middleware/auth.js";
import { parseId, validate } from "../../middleware/validate.js";
import { promote } from "../seller-applications/seller-applications.service.js";
import { toProfile, updateProfile } from "./users.service.js";
import { updateProfileSchema } from "./users.validation.js";

export const usersRoutes = Router();

usersRoutes.get("/me", requireUser, async (req, res) => {
  res.json({ success: true, data: await toProfile(req.user!) });
});

usersRoutes.patch("/me", requireUser, async (req, res) => {
  const input = validate(updateProfileSchema, req.body);
  res.json({ success: true, data: await updateProfile(req.user!, input) });
});

usersRoutes.post("/:id/promote", requireUser, requireRole("admin"), async (req, res) => {
  res.json({ success: true, data: await promote(parseId(req.params.id), req.user!) });
});
