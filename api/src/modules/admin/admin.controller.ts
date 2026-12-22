import type { Request, Response } from "express";
import { pageSchema } from "../../middleware/pagination.js";
import { validate } from "../../middleware/validate.js";
import { searchAllListings } from "../listings/listings.service.js";
import { adminListingsSchema } from "../listings/listings.validation.js";
import { listTransactions } from "../payments/history.service.js";
import { transactionsSchema } from "../payments/payments.validation.js";
import { listFailedRefunds } from "../payments/refund.service.js";
import { listByStatusSchema } from "../seller-applications/seller-applications.validation.js";
import * as service from "./admin.service.js";

export async function sellers(req: Request, res: Response) {
  const query = validate(listByStatusSchema, req.query);
  res.json({ success: true, ...(await service.listSellers(query)) });
}

export async function listings(req: Request, res: Response) {
  const query = validate(adminListingsSchema, req.query);
  res.json({ success: true, ...(await searchAllListings(query)) });
}

export async function transactions(req: Request, res: Response) {
  const query = validate(transactionsSchema, req.query);
  res.json({ success: true, ...(await listTransactions(query)) });
}

export async function failedRefunds(req: Request, res: Response) {
  const query = validate(pageSchema, req.query);
  res.json({ success: true, ...(await listFailedRefunds(query)) });
}
