import { fromNodeHeaders, toNodeHandler } from "better-auth/node";
import type { Request, Response } from "express";
import { auth } from "../../config/betterAuth.js";
import { rateLimit } from "../../middleware/rateLimit.js";
import { validate } from "../../middleware/validate.js";
import * as service from "./auth.service.js";
import { loginSchema, registerSchema } from "./auth.validation.js";

// BetterAuth answers these requests itself.
export const betterAuth = toNodeHandler(auth);

export async function register(req: Request, res: Response) {
  await rateLimit("auth-ip", req.ip);
  const input = validate(registerSchema, req.body);
  send(res, 201, await service.register(input, fromNodeHeaders(req.headers)));
}

export async function login(req: Request, res: Response) {
  await rateLimit("auth-ip", req.ip);
  const input = validate(loginSchema, req.body);
  // Counted before the password check, so parallel guesses cannot pass the limit together.
  // A successful login is taken back, so only failed attempts count.
  const undoCount = await rateLimit("login-email", input.email);
  const result = await service.login(input, fromNodeHeaders(req.headers));
  await undoCount();
  send(res, 200, result);
}

export async function logout(req: Request, res: Response) {
  send(res, 200, await service.logout(fromNodeHeaders(req.headers)));
}

export async function session(req: Request, res: Response) {
  send(res, 200, await service.getSession(fromNodeHeaders(req.headers)));
}

// Sends our normal envelope plus the session cookie that BetterAuth set or cleared.
function send(res: Response, status: number, result: { headers: Headers; data: object }) {
  res.setHeader("Cache-Control", "no-store");
  res.append("Set-Cookie", result.headers.getSetCookie());
  res.status(status).json({ success: true, data: result.data });
}
