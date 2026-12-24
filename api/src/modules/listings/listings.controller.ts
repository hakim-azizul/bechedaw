import type { Request, Response } from "express";
import { parseId, validate } from "../../middleware/validate.js";
import { rejectSchema } from "../seller-applications/seller-applications.validation.js";
import * as service from "./listings.service.js";
import {
  createListingSchema,
  featureSchema,
  myListingsSchema,
  searchListingsSchema,
  updateListingSchema,
} from "./listings.validation.js";

export async function search(req: Request, res: Response) {
  const query = validate(searchListingsSchema, req.query);
  res.json({ success: true, ...(await service.searchListings(query)) });
}

export async function featured(_req: Request, res: Response) {
  res.json({ success: true, data: await service.listFeatured() });
}

export async function mine(req: Request, res: Response) {
  const query = validate(myListingsSchema, req.query);
  res.json({ success: true, ...(await service.listMyListings(req.user!, query)) });
}

// Known search engine, link preview and test bots, by their User-Agent. "bot" alone covers Googlebot,
// bingbot, Applebot, Twitterbot, GPTBot and many more. The web server passes on its visitor's User-Agent.
const BOTS =
  /bot|crawl|spider|slurp|facebookexternalhit|facebookcatalog|embedly|whatsapp|pinterest|mediapartners-google|google-inspectiontool|lighthouse|headlesschrome/i;

export async function getOne(req: Request, res: Response) {
  const isBot = BOTS.test(req.get("user-agent") ?? "");
  res.json({ success: true, data: await service.getListing(parseId(req.params.id), req.user, isBot) });
}

export async function create(req: Request, res: Response) {
  const input = validate(createListingSchema, req.body);
  res.status(201).json({ success: true, data: await service.createListing(req.user!, input) });
}

export async function update(req: Request, res: Response) {
  const input = validate(updateListingSchema, req.body);
  res.json({ success: true, data: await service.updateListing(parseId(req.params.id), req.user!, input) });
}

export async function remove(req: Request, res: Response) {
  res.json({ success: true, data: await service.deleteListing(parseId(req.params.id), req.user!) });
}

export async function approve(req: Request, res: Response) {
  res.json({ success: true, data: await service.approveListing(parseId(req.params.id)) });
}

export async function reject(req: Request, res: Response) {
  const { reason } = validate(rejectSchema, req.body);
  res.json({ success: true, data: await service.rejectListing(parseId(req.params.id), reason) });
}

export async function takeDown(req: Request, res: Response) {
  const { reason } = validate(rejectSchema, req.body);
  res.json({ success: true, data: await service.removeListing(parseId(req.params.id), req.user!, reason) });
}

export async function feature(req: Request, res: Response) {
  const { isFeatured } = validate(featureSchema, req.body);
  res.json({ success: true, data: await service.featureListing(parseId(req.params.id), isFeatured) });
}
