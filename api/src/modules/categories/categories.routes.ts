import { Router } from "express";
import { requireRole, requireUser } from "../../middleware/auth.js";
import * as controller from "./categories.controller.js";

export const categoriesRoutes = Router();

const adminOnly = [requireUser, requireRole("admin")];

categoriesRoutes.get("/", controller.list);
categoriesRoutes.get("/:slug", controller.getOne);
categoriesRoutes.post("/", ...adminOnly, controller.create);
categoriesRoutes.patch("/:id", ...adminOnly, controller.update);
categoriesRoutes.delete("/:id", ...adminOnly, controller.remove);
