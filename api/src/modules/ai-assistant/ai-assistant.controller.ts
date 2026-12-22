import type { Request, Response } from "express";
import { HttpError } from "../../middleware/errors.js";
import { validate } from "../../middleware/validate.js";
import * as service from "./ai-assistant.service.js";
import { chatSchema } from "./ai-assistant.validation.js";

export async function chat(req: Request, res: Response) {
  const input = validate(chatSchema, req.body);
  if (!input.message) throw new HttpError(400, "ERR_EMPTY_MESSAGE", "Please type a message.");
  res.json({ success: true, data: await service.chat(input) });
}

export async function categories(_req: Request, res: Response) {
  res.json({ success: true, data: await service.listCategoryHelp() });
}
