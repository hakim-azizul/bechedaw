import { Router, type RequestHandler } from "express";
import { optionalAuth } from "../../middleware/auth.js";
import { HttpError } from "../../middleware/errors.js";
import { rateLimit } from "../../middleware/rateLimit.js";
import { validate } from "../../middleware/validate.js";
import * as service from "./ai-assistant.service.js";
import { chatSchema } from "./ai-assistant.validation.js";

export const aiAssistantRoutes = Router();

// Guests may use the assistant too, with a stricter limit per IP address (Q-85).
const limitAi: RequestHandler = async (req, _res, next) => {
  await (req.user ? rateLimit("ai-user", req.user._id.toString()) : rateLimit("ai-guest", req.ip));
  next();
};

aiAssistantRoutes.use(optionalAuth, limitAi);

aiAssistantRoutes.post("/chat", async (req, res) => {
  const input = validate(chatSchema, req.body);
  if (!input.message) throw new HttpError(400, "ERR_EMPTY_MESSAGE", "Please type a message.");
  res.json({ success: true, data: await service.chat(input) });
});

aiAssistantRoutes.get("/categories", async (_req, res) => {
  res.json({ success: true, data: await service.listCategoryHelp() });
});
