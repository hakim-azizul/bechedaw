import { Router } from "express";
import { requireRole, requireUser } from "../../middleware/auth.js";
import { parseId, validate } from "../../middleware/validate.js";
import { promote } from "../seller-applications/seller-applications.service.js";
import { rejectSchema } from "../seller-applications/seller-applications.validation.js";
import { banUser, getUserWithOrders, listUsers, toProfile, unbanUser, updateProfile } from "./users.service.js";
import { updateProfileSchema, usersSchema } from "./users.validation.js";

export const usersRoutes = Router();

usersRoutes.get("/me", requireUser, async (req, res) => {
  res.json({ success: true, data: await toProfile(req.user!) });
});

usersRoutes.patch("/me", requireUser, async (req, res) => {
  const input = validate(updateProfileSchema, req.body);
  res.json({ success: true, data: await updateProfile(req.user!, input) });
});

// Everything below is only for admins.
usersRoutes.use(requireUser, requireRole("admin"));

usersRoutes.get("/", async (req, res) => {
  const query = validate(usersSchema, req.query);
  res.json({ success: true, ...(await listUsers(query)) });
});

usersRoutes.get("/:id", async (req, res) => {
  res.json({ success: true, data: await getUserWithOrders(parseId(req.params.id)) });
});

usersRoutes.post("/:id/ban", async (req, res) => {
  const { reason } = validate(rejectSchema, req.body);
  res.json({ success: true, data: await banUser(parseId(req.params.id), reason, req.user!) });
});

usersRoutes.post("/:id/unban", async (req, res) => {
  res.json({ success: true, data: await unbanUser(parseId(req.params.id)) });
});

usersRoutes.post("/:id/promote", async (req, res) => {
  res.json({ success: true, data: await promote(parseId(req.params.id), req.user!) });
});
