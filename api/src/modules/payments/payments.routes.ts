import { Router } from "express";
import Stripe from "stripe";
import { env } from "../../config/env.js";
import { stripe } from "../../config/stripe.js";
import { requireRole, requireUser } from "../../middleware/auth.js";
import { HttpError } from "../../middleware/errors.js";
import { rateLimit } from "../../middleware/rateLimit.js";
import { parseId, validate } from "../../middleware/validate.js";
import { retryPayment } from "../orders/checkout.service.js";
import { confirmSession, handleExpiredSession } from "./confirm.service.js";
import { listHistory } from "./history.service.js";
import { callbackSchema, historySchema, retrySchema } from "./payments.validation.js";
import { handleRefundedCharge, retryRefund } from "./refund.service.js";

export const paymentsRoutes = Router();

const invalidSession = () => new HttpError(400, "ERR_INVALID_SESSION", "This payment does not exist.");

paymentsRoutes.post("/retry", requireUser, requireRole("user", "seller"), async (req, res) => {
  const { orderId } = validate(retrySchema, req.body);
  await rateLimit("checkout", String(req.user!._id));
  res.json({ success: true, data: await retryPayment(req.user!, orderId) });
});

paymentsRoutes.get("/history", requireUser, async (req, res) => {
  const query = validate(historySchema, req.query);
  res.json({ success: true, ...(await listHistory(req.user!, query)) });
});

paymentsRoutes.post("/:id/refund/retry", requireUser, requireRole("admin"), async (req, res) => {
  res.json({ success: true, data: await retryRefund(parseId(req.params.id)) });
});

// Stripe sends the buyer's browser here after paying. Public, because nothing in the address is trusted:
// the payment is checked with Stripe itself.
paymentsRoutes.get("/callback", async (req, res) => {
  const query = callbackSchema.safeParse(req.query);
  if (!query.success) throw invalidSession();

  const url = new URL(env.PAYMENT_SUCCESS_URL);
  try {
    const result = await confirmSession(query.data.session_id);
    if (!result) throw invalidSession();
    url.searchParams.set("status", result.status);
    if (result.orderId) url.searchParams.set("orderId", String(result.orderId));
  } catch (err) {
    if (err instanceof HttpError) throw err;
    if (err instanceof Stripe.errors.StripeError && err.code === "resource_missing") throw invalidSession();
    // The buyer has paid, so they still see the result page. The webhook finishes the work.
    console.error("Callback failed", err);
    url.searchParams.set("status", "pending");
  }
  res.redirect(url.href);
});

// Stripe reports payments here too, in case the buyer closes the browser before the callback. When this
// fails, Stripe tries again later. req.body is the raw body (see app.ts), which the signature needs.
paymentsRoutes.post("/webhook", async (req, res) => {
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      req.headers["stripe-signature"] ?? "",
      env.STRIPE_WEBHOOK_SECRET,
    );
  } catch {
    throw new HttpError(400, "ERR_INVALID_SIGNATURE", "The signature is not valid.");
  }

  if (event.type === "checkout.session.completed") await confirmSession(event.data.object.id);
  if (event.type === "checkout.session.expired") await handleExpiredSession(event.data.object.id);
  if (event.type === "charge.refunded") {
    const { payment_intent: intent, refunded } = event.data.object;
    // `refunded` is false after a partial refund, which this site never makes.
    if (intent && refunded) await handleRefundedCharge(typeof intent === "string" ? intent : intent.id);
  }
  res.json({ success: true });
});
