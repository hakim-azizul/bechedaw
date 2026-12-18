import { Router } from "express";
import { requireUser } from "../../middleware/auth.js";
import { rateLimit } from "../../middleware/rateLimit.js";
import { validate } from "../../middleware/validate.js";
import { signUpload } from "./uploads.service.js";
import { signSchema } from "./uploads.validation.js";

export const uploadsRoutes = Router();

uploadsRoutes.post("/sign", requireUser, async (req, res) => {
  const user = req.user!;
  await rateLimit("upload", String(user._id));
  const input = validate(signSchema, req.body);
  res.status(201).json({ success: true, data: signUpload(input, user) });
});
