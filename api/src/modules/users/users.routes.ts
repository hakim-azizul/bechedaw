import { Router } from "express";
import { requireUser } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import { toProfile, updateProfile } from "./users.service.js";
import { updateProfileSchema } from "./users.validation.js";

export const usersRoutes = Router();

usersRoutes.get("/me", requireUser, (req, res) => {
  res.json({ success: true, data: toProfile(req.user!) });
});

usersRoutes.patch("/me", requireUser, async (req, res) => {
  const input = validate(updateProfileSchema, req.body);
  res.json({ success: true, data: await updateProfile(req.user!, input) });
});
