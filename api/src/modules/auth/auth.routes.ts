import { Router } from "express";
import * as controller from "./auth.controller.js";

export const authRoutes = Router();

// The only BetterAuth endpoints we expose; every other one stays unreachable (404).
authRoutes.get(["/jwks", "/token"], controller.betterAuth);

authRoutes.post("/register", controller.register);
authRoutes.post("/login", controller.login);
authRoutes.post("/logout", controller.logout);
authRoutes.get("/session", controller.session);
