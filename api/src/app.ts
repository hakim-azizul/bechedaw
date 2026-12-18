import express from "express";

// Vercel detects this file as the entry point and serves the default export.
const app = express();

// Friendly answer for anyone who opens the server URL directly.
app.get("/", (_req, res) => {
  res.json({ name: "Bechedaw API", status: "ok" });
});

app.get("/api/health", (_req, res) => {
  res.json({ success: true, data: { status: "ok" } });
});

export default app;
