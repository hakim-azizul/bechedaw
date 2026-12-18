import { Router } from "express";
import { requireRole, requireUser } from "../../middleware/auth.js";
import { HttpError } from "../../middleware/errors.js";
import { rateLimit } from "../../middleware/rateLimit.js";
import { parseId, validate } from "../../middleware/validate.js";
import { applications } from "../seller-applications/seller-applications.model.js";
import { documentLink, signUpload } from "./uploads.service.js";
import { signSchema } from "./uploads.validation.js";

export const uploadsRoutes = Router();

uploadsRoutes.post("/sign", requireUser, async (req, res) => {
  const user = req.user!;
  await rateLimit("upload", String(user._id));
  const input = validate(signSchema, req.body);
  res.status(201).json({ success: true, data: signUpload(input, user) });
});

// Opens the identity document of a seller application. Admins only.
uploadsRoutes.get("/document/:id", requireUser, requireRole("admin"), async (req, res) => {
  const application = await applications.findOne({ _id: parseId(req.params.id) });
  if (!application?.nidOrDocument) {
    throw new HttpError(404, "ERR_NOT_FOUND", "This application has no document.");
  }
  res.json({ success: true, data: documentLink(application.nidOrDocument) });
});
