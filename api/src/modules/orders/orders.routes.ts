import { Router } from "express";
import { requireRole, requireUser } from "../../middleware/auth.js";
import { rateLimit } from "../../middleware/rateLimit.js";
import { validate } from "../../middleware/validate.js";
import { checkout } from "./checkout.service.js";
import { checkoutSchema } from "./orders.validation.js";

export const ordersRoutes = Router();

// Every seller can buy too, approved or not (Q-84).
ordersRoutes.post("/checkout", requireUser, requireRole("user", "seller"), async (req, res) => {
  const input = validate(checkoutSchema, req.body);
  await rateLimit("checkout", String(req.user!._id));
  const { isNew, ...data } = await checkout(req.user!, input);
  res.status(isNew ? 201 : 200).json({ success: true, data });
});
