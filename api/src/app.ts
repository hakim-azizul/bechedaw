import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { client, db } from "./config/mongo.js";
import { ensureIndexes } from "./db/indexes.js";
import { errorHandler, HttpError, notFound } from "./middleware/errors.js";
import { adminRoutes } from "./modules/admin/admin.routes.js";
import { aiAssistantRoutes } from "./modules/ai-assistant/ai-assistant.routes.js";
import { analyticsRoutes } from "./modules/analytics/analytics.routes.js";
import { authRoutes } from "./modules/auth/auth.routes.js";
import { categoriesRoutes } from "./modules/categories/categories.routes.js";
import { listingsRoutes } from "./modules/listings/listings.routes.js";
import { notificationsRoutes } from "./modules/notifications/notifications.routes.js";
import { ordersRoutes } from "./modules/orders/orders.routes.js";
import { paymentsRoutes } from "./modules/payments/payments.routes.js";
import { reviewsRoutes } from "./modules/reviews/reviews.routes.js";
import { sellerApplicationsRoutes } from "./modules/seller-applications/seller-applications.routes.js";
import { uploadsRoutes } from "./modules/uploads/uploads.routes.js";
import { usersRoutes } from "./modules/users/users.routes.js";
import { wishlistRoutes } from "./modules/wishlist/wishlist.routes.js";

// Vercel detects this file as the entry point and serves the default export.
const app = express();

// Vercel is the one proxy in front of us, so req.ip is the address it reports, not a client's claim.
app.set("trust proxy", 1);

app.use(helmet());
app.use(
  cors({
    origin: [env.CLIENT_ORIGIN],
    allowedHeaders: ["Authorization", "Content-Type"],
    maxAge: 600, // browsers may reuse the CORS check for 10 minutes
  }),
);
// The Stripe signature covers the exact bytes of the body, so this route must come before the JSON parser.
app.use("/api/payments/webhook", express.raw({ type: "application/json", limit: "1mb" }));
app.use(express.json({ limit: "1mb" }));

// Friendly answer for anyone who opens the server URL directly.
app.get("/", (_req, res) => {
  res.json({ name: "Bechedaw API", status: "ok" });
});

function databaseUnavailable(err: unknown): never {
  console.error(err);
  throw new HttpError(503, "ERR_DATABASE_UNAVAILABLE", "The database cannot be reached.");
}

// After a failed first connection the driver stays closed until connect() is called again.
// When already connected, connect() returns at once.
app.use("/api", async (_req, _res, next) => {
  await client.connect().catch(databaseUnavailable);
  await ensureIndexes();
  next();
});

app.get("/api/health", async (_req, res) => {
  await db.command({ ping: 1 }).catch(databaseUnavailable);
  res.json({ success: true, data: { status: "ok", database: "connected" } });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/uploads", uploadsRoutes);
app.use("/api/categories", categoriesRoutes);
app.use("/api/listings", listingsRoutes);
app.use("/api/orders", ordersRoutes);
app.use("/api/payments", paymentsRoutes);
app.use("/api/reviews", reviewsRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/notifications", notificationsRoutes);
app.use("/api/seller-applications", sellerApplicationsRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/ai", aiAssistantRoutes);

// These two stay last: unknown routes first, then every error.
app.use(notFound);
app.use(errorHandler);

export default app;
