import { Router } from "express";
import { requireRole, requireUser } from "../../middleware/auth.js";
import { parseId, validate } from "../../middleware/validate.js";
import * as service from "./categories.service.js";
import {
  createCategorySchema,
  listCategoriesSchema,
  updateCategorySchema,
} from "./categories.validation.js";

export const categoriesRoutes = Router();

const adminOnly = [requireUser, requireRole("admin")];

categoriesRoutes.get("/", async (req, res) => {
  const { activeOnly } = validate(listCategoriesSchema, req.query);
  res.json({ success: true, data: await service.listCategories(activeOnly) });
});

categoriesRoutes.get("/:slug", async (req, res) => {
  res.json({ success: true, data: await service.getCategory(req.params.slug) });
});

categoriesRoutes.post("/", ...adminOnly, async (req, res) => {
  const input = validate(createCategorySchema, req.body);
  res.status(201).json({ success: true, data: await service.createCategory(input) });
});

categoriesRoutes.patch("/:id", ...adminOnly, async (req, res) => {
  const input = validate(updateCategorySchema, req.body);
  res.json({ success: true, data: await service.updateCategory(parseId(req.params.id), input) });
});

categoriesRoutes.delete("/:id", ...adminOnly, async (req, res) => {
  await service.deleteCategory(parseId(req.params.id));
  res.json({ success: true, data: { deleted: true } });
});
