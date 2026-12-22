import { Router } from "express";
import { optionalAuth, requireApprovedSeller, requireRole, requireUser } from "../../middleware/auth.js";
import * as controller from "./listings.controller.js";

export const listingsRoutes = Router();

const sellerOnly = [requireUser, requireApprovedSeller];
const adminOnly = [requireUser, requireRole("admin")];

listingsRoutes.get("/", controller.search);
listingsRoutes.get("/featured", controller.featured);
listingsRoutes.get("/mine", ...sellerOnly, controller.mine);
// After /featured and /mine, because ":id" would match those words too.
listingsRoutes.get("/:id", optionalAuth, controller.getOne);
listingsRoutes.post("/", ...sellerOnly, controller.create);
listingsRoutes.patch("/:id", ...sellerOnly, controller.update);
listingsRoutes.delete("/:id", requireUser, requireRole("seller", "admin"), controller.remove);
listingsRoutes.post("/:id/approve", ...adminOnly, controller.approve);
listingsRoutes.post("/:id/reject", ...adminOnly, controller.reject);
listingsRoutes.post("/:id/remove", ...adminOnly, controller.takeDown);
listingsRoutes.post("/:id/feature", ...adminOnly, controller.feature);
