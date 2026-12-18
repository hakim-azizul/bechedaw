import express from "express";
import { db } from "./config/mongo.js";

// Vercel detects this file as the entry point and serves the default export.
const app = express();

// Friendly answer for anyone who opens the server URL directly.
app.get("/", (_req, res) => {
  res.json({ name: "Bechedaw API", status: "ok" });
});

app.get("/api/health", async (_req, res) => {
  try {
    await db.command({ ping: 1 });
    res.json({ success: true, data: { status: "ok", database: "connected" } });
  } catch {
    res.status(503).json({
      success: false,
      error: { code: "ERR_DATABASE_UNAVAILABLE", message: "The database cannot be reached." },
    });
  }
});

export default app;
