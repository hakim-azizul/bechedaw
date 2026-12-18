import express from "express";

// Vercel detects this file as the entry point and serves the default export.
const app = express();

app.get("/api/health", (_req, res) => {
  res.json({ success: true, data: { status: "ok" } });
});

export default app;
