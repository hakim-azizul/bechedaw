import { Router } from "express";
import { requireRole, requireUser } from "../../middleware/auth.js";
import { pageSchema } from "../../middleware/pagination.js";
import { validate } from "../../middleware/validate.js";
import { searchAllListings } from "../listings/listings.service.js";
import { adminListingsSchema } from "../listings/listings.validation.js";
import { listTransactions } from "../payments/history.service.js";
import { transactionsSchema } from "../payments/payments.validation.js";
import { listFailedRefunds } from "../payments/refund.service.js";
import { listByStatusSchema } from "../seller-applications/seller-applications.validation.js";
import * as service from "./admin.service.js";

export const adminRoutes = Router();

adminRoutes.use(requireUser, requireRole("admin"));

adminRoutes.get("/sellers", async (req, res) => {
  const query = validate(listByStatusSchema, req.query);
  res.json({ success: true, ...(await service.listSellers(query)) });
});

adminRoutes.get("/listings", async (req, res) => {
  const query = validate(adminListingsSchema, req.query);
  res.json({ success: true, ...(await searchAllListings(query)) });
});

adminRoutes.get("/transactions", async (req, res) => {
  const query = validate(transactionsSchema, req.query);
  res.json({ success: true, ...(await listTransactions(query)) });
});

adminRoutes.get("/refunds/needs-attention", async (req, res) => {
  const query = validate(pageSchema, req.query);
  res.json({ success: true, ...(await listFailedRefunds(query)) });
});
