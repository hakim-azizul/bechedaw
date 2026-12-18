Purpose: Describe the production deployment topology and verification steps required by the brief.

# Deployment

## Monorepo deployment (Q-76)

One repository contains web/ and pi/. Deploy as **two hosting projects** from the same repo:
- Web project: Root Directory web/ (Next.js).
- API project: Root Directory pi/ (Express).

## Topology

| Component | Requirement |
|---|---|
| Web (Next.js, web/) | HTTPS host with App Router fallback so every route resolves on hard refresh |
| API (Express, pi/) | Node process behind HTTPS reverse proxy; CORS limited to exact web origin. Default target is a long-running Node process; serverless is possible only with the constraints below. |
| MongoDB | Atlas replica set (transactions for approval, promotion, refund/confirmation/ban) |
| Stripe | Test-mode Checkout; `success_url` = backend callback; webhook endpoint configured with signing secret |
| Cloudinary | Public listing images; private/restricted document folder |
| Gemini | Backend-only calls |

## Runtime consequences (serverless vs long-running)

| Concern | Long-running (default) | Serverless (if used) |
|---|---|---|
| MongoDB connection | Reuse a singleton connection across requests | Reuse cached connection across warm invocations; never create per-request unbounded connections; set conservative pool/timeout |
| Transactions | Atlas replica set required (same) | Same Atlas replica set required; keep transactions short (no external Stripe calls inside tx, BR-EXT-01) |
| Rate limiting | MongoDB-backed store or shared store recommended | MUST NOT rely on in-memory counters; use MongoDB-backed/shared store or document the limitation and apply edge/WAF limiting |
| Webhook raw body | Mount `express.raw()` on `/api/payments/webhook` before `express.json()` | Same; ensure platform does not pre-parse body before signature verification |
| `trust proxy` | Set when behind reverse proxy/load balancer | Set appropriately for platform proxy chain so rate-limit IP and HTTPS detection are correct |

## Steps

1. Provision MongoDB Atlas replica set, create database user, allow app IPs, set `MONGODB_URI`.
2. Create indexes from [../database/indexes.md](../database/indexes.md) (including partial unique indexes #6, #26, #27, #28).
3. Seed data from [../database/seed-data.md](../database/seed-data.md).
4. Deploy server with all server env vars; confirm `/api/health` returns 200.
5. Deploy client with only `NEXT_PUBLIC_*` vars; confirm deep-route refresh works.
6. Configure Stripe webhook `POST /api/payments/webhook` with signing secret; configure `success_url` to `GET /api/payments/callback?session_id=...`.
8. Verify the three test credentials and a test-mode payment end to end.

## Verification checklist

- [ ] No CORS, 404, or 504 errors on defined routes.
- [ ] Landing page loads without errors.
- [ ] Refreshing any route works; private-route refresh keeps the session.
- [ ] Admin/User/Seller auth and RBAC pass in production.
- [ ] Payment callback and webhook both work and are idempotent.
- [ ] Q-32 currency verified (BDT or USD fallback); `PAYMENT_CURRENCY` and exponent config set.
- [ ] `CHECKOUT_SESSION_TTL_MIN=31` configured and Stripe session uses it.

## Related docs

- [../requirements/deployment-requirements.md](../requirements/deployment-requirements.md)
- [environment-variables.md](environment-variables.md)
- [../planning/deployment-checklist.md](../planning/deployment-checklist.md)
- [security.md](security.md)