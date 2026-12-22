import type { Request, Response } from "express";
import { parseId, validate } from "../../middleware/validate.js";
import * as service from "./wishlist.service.js";
import { wishlistSchema } from "./wishlist.validation.js";

export async function list(req: Request, res: Response) {
  const query = validate(wishlistSchema, req.query);
  res.json({ success: true, ...(await service.listWishlist(req.user!, query)) });
}

export async function add(req: Request, res: Response) {
  res.json({ success: true, data: await service.addToWishlist(req.user!, parseId(req.params.listingId)) });
}

export async function remove(req: Request, res: Response) {
  res.json({ success: true, data: await service.removeFromWishlist(req.user!, parseId(req.params.listingId)) });
}
