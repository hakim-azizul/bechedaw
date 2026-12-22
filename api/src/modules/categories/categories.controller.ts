import type { Request, Response } from "express";
import { parseId, validate } from "../../middleware/validate.js";
import * as service from "./categories.service.js";
import {
  createCategorySchema,
  listCategoriesSchema,
  updateCategorySchema,
} from "./categories.validation.js";

export async function list(req: Request, res: Response) {
  const { activeOnly } = validate(listCategoriesSchema, req.query);
  res.json({ success: true, data: await service.listCategories(activeOnly) });
}

export async function getOne(req: Request<{ slug: string }>, res: Response) {
  res.json({ success: true, data: await service.getCategory(req.params.slug) });
}

export async function create(req: Request, res: Response) {
  const input = validate(createCategorySchema, req.body);
  res.status(201).json({ success: true, data: await service.createCategory(input) });
}

export async function update(req: Request, res: Response) {
  const input = validate(updateCategorySchema, req.body);
  res.json({ success: true, data: await service.updateCategory(parseId(req.params.id), input) });
}

export async function remove(req: Request, res: Response) {
  await service.deleteCategory(parseId(req.params.id));
  res.json({ success: true, data: { deleted: true } });
}
