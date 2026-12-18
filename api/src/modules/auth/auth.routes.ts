import { fromNodeHeaders, toNodeHandler } from "better-auth/node";
import { Router, type Response } from "express";
import { auth } from "../../config/betterAuth.js";
import { rateLimit } from "../../middleware/rateLimit.js";
import { validate } from "../../middleware/validate.js";
import * as service from "./auth.service.js";
import { loginSchema, registerSchema } from "./auth.validation.js";

export const authRoutes = Router();

// The only BetterAuth endpoints we expose; every other one stays unreachable (404).
authRoutes.get(["/jwks", "/token"], toNodeHandler(auth));

authRoutes.post("/register", async (req, res) => {
  await rateLimit("auth-ip", req.ip);
  const input = validate(registerSchema, req.body);
  send(res, 201, await service.register(input, fromNodeHeaders(req.headers)));
});

authRoutes.post("/login", async (req, res) => {
  await rateLimit("auth-ip", req.ip);
  const input = validate(loginSchema, req.body);
  // Counted before the password check, so parallel guesses cannot pass the limit together.
  // A successful login is taken back, so only failed attempts count.
  const undoCount = await rateLimit("login-email", input.email);
  const result = await service.login(input, fromNodeHeaders(req.headers));
  await undoCount();
  send(res, 200, result);
});

authRoutes.post("/logout", async (req, res) => {
  send(res, 200, await service.logout(fromNodeHeaders(req.headers)));
});

authRoutes.get("/session", async (req, res) => {
  send(res, 200, await service.getSession(fromNodeHeaders(req.headers)));
});

// Sends our normal envelope plus the session cookie that BetterAuth set or cleared.
function send(res: Response, status: number, result: { headers: Headers; data: object }) {
  res.setHeader("Cache-Control", "no-store");
  res.append("Set-Cookie", result.headers.getSetCookie());
  res.status(status).json({ success: true, data: result.data });
}
