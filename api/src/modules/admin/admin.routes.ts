import { Router } from "express";
import { requireRole, requireUser } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import { listByStatusSchema } from "../seller-applications/seller-applications.validation.js";
import * as service from "./admin.service.js";

export const adminRoutes = Router();

adminRoutes.use(requireUser, requireRole("admin"));

adminRoutes.get("/sellers", async (req, res) => {
  const query = validate(listByStatusSchema, req.query);
  res.json({ success: true, ...(await service.listSellers(query)) });
});
