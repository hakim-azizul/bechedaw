import { Router, type RequestHandler } from "express";
import { optionalAuth } from "../../middleware/auth.js";
import { rateLimit } from "../../middleware/rateLimit.js";
import * as controller from "./ai-assistant.controller.js";

export const aiAssistantRoutes = Router();

// Guests may use the assistant too, with a stricter limit per IP address (Q-85).
const limitAi: RequestHandler = async (req, _res, next) => {
  await (req.user ? rateLimit("ai-user", req.user._id.toString()) : rateLimit("ai-guest", req.ip));
  next();
};

aiAssistantRoutes.use(optionalAuth, limitAi);

aiAssistantRoutes.post("/chat", controller.chat);
aiAssistantRoutes.get("/categories", controller.categories);
