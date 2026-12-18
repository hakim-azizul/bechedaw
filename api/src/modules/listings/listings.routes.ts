import { Router } from "express";
import { optionalAuth, requireApprovedSeller, requireRole, requireUser } from "../../middleware/auth.js";
import { parseId, validate } from "../../middleware/validate.js";
import * as service from "./listings.service.js";
import {
  createListingSchema,
  myListingsSchema,
  searchListingsSchema,
  updateListingSchema,
} from "./listings.validation.js";

export const listingsRoutes = Router();

const sellerOnly = [requireUser, requireApprovedSeller];

listingsRoutes.get("/", async (req, res) => {
  const query = validate(searchListingsSchema, req.query);
  res.json({ success: true, ...(await service.searchListings(query)) });
});

listingsRoutes.get("/featured", async (_req, res) => {
  res.json({ success: true, data: await service.listFeatured() });
});

listingsRoutes.get("/mine", ...sellerOnly, async (req, res) => {
  const query = validate(myListingsSchema, req.query);
  res.json({ success: true, ...(await service.listMyListings(req.user!, query)) });
});

// After /featured and /mine, because ":id" would match those words too.
listingsRoutes.get("/:id", optionalAuth, async (req, res) => {
  res.json({ success: true, data: await service.getListing(parseId(req.params.id), req.user) });
});

listingsRoutes.post("/", ...sellerOnly, async (req, res) => {
  const input = validate(createListingSchema, req.body);
  res.status(201).json({ success: true, data: await service.createListing(req.user!, input) });
});

listingsRoutes.patch("/:id", ...sellerOnly, async (req, res) => {
  const input = validate(updateListingSchema, req.body);
  res.json({ success: true, data: await service.updateListing(parseId(req.params.id), req.user!, input) });
});

listingsRoutes.delete("/:id", requireUser, requireRole("seller", "admin"), async (req, res) => {
  res.json({ success: true, data: await service.deleteListing(parseId(req.params.id), req.user!) });
});
