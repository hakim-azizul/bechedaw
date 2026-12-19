Purpose: Describe the production deployment topology and verification steps required by the brief.

# Deployment

## Monorepo deployment (Q-76, Q-86)

One repository contains `web/` and `api/`. Deploy as **two Vercel projects** from the same repository:

- Web project: Root Directory `web/` (Next.js).
- API project: Root Directory `api/` (Express as a serverless function).

Both are deployed on 2026-12-18, before feature work, and smoke-tested daily (Q-89).

## Topology

| Component | Requirement |
|---|---|
| Web (Next.js, `web/`) | Vercel, HTTPS. App Router serves every route on hard refresh. Proxies `/api/auth/*` to the API (Q-83). |
| API (Express, `api/`) | Vercel serverless function, HTTPS. All paths route to the one Express app. CORS limited to the exact web origin. |
| MongoDB | Atlas replica set (transactions for approval, promotion, refund, confirmation, ban) |
| Stripe | Test-mode Checkout; `success_url` = backend callback; webhook endpoint configured with signing secret |
| Cloudinary | Public listing images; private/restricted document folder. The browser uploads directly, so files never pass through the function. |
| Gemini | Backend-only calls |

## Serverless rules (Q-86)

| Concern | Rule |
|---|---|
| MongoDB connection | One cached client per warm instance, small pool, short server-selection timeout. Never connect per request. Place the function region near the Atlas cluster. |
| Atlas network access | Vercel has no fixed outbound IP by default, so allow access from anywhere and rely on a strong database user and TLS. |
| Transactions | Keep them short; no external calls inside (BR-EXT-01). |
| Work after the response | None. Post-commit cleanup (expire sessions, release reservations, refunds) is awaited before responding, because the instance may freeze afterwards. |
| Rate limiting | MongoDB-backed store only; in-memory counters are per instance and do not protect anything here (NFR-SEC-10). |
| Webhook raw body | `express.raw()` on `/api/payments/webhook` before any JSON parser; confirm the platform does not pre-parse the body. |
| `trust proxy` | Set for the Vercel proxy chain. Proven live on 2026-12-18: through the web proxy the API sees the visitor's own IP, the same as on a direct call, and a faked `X-Forwarded-For` is ignored. Login is also limited per email. |
| Time limit | Gemini calls use a timeout below the function limit and return `502 ERR_AI_PROVIDER`, never a platform `504`. |

Checked against Vercel's official docs on 2026-12-18:

- Express is detected from `src/app.ts` with a default export; no `vercel.json`, build command or rewrite is needed.
- Hobby functions run up to 300 seconds. Request and response bodies are limited to 4.5 MB, which is why images go straight to Cloudinary.
- The default region is `iad1` (Washington, D.C.). Set the region nearest to the Atlas cluster in Settings > Functions.
- The build type-checks `src/app.ts` with its own module lookup, which picks CommonJS types under `NodeNext`. `api/tsconfig.json` therefore uses `module: ESNext` with `moduleResolution: Bundler`. `npm run typecheck` also runs a `NodeNext` pass, because only that reports missing `.js` endings.
- `express.static()` is ignored on Vercel; the API serves no static files.

> ASSUMPTION: Q-86 - forwarded-IP headers and the webhook raw body still have to be proven on the live deployment.

## Steps

1. Provision the MongoDB Atlas replica set, create a database user, configure network access, set `MONGODB_URI`.
2. Create indexes from [../database/indexes.md](../database/indexes.md), including the partial unique indexes.
3. Deploy the API with all API env vars; confirm `/api/health` returns 200.
4. Deploy the web app with only `NEXT_PUBLIC_*` vars; confirm deep-route refresh works.
5. Set `CLIENT_ORIGIN`, `BETTER_AUTH_URL` (both the web origin) and `API_URL` to the final URLs; redeploy; prove login plus private-page refresh through the proxy.
6. Configure the Stripe webhook `POST /api/payments/webhook` with its signing secret, the events of [API-PAYMENT-03](../api/payments.md) and snapshot payloads. Its API version (`2026-10-28.endive`) must be the one of the `stripe` package, so that package is pinned to exactly `23.1.0`. The app builds `success_url` from `API_URL`.
7. Seed data from [../database/seed-data.md](../database/seed-data.md).
8. Verify the three test credentials and a test-mode payment end to end.

## Verification checklist

- [ ] No CORS, 404, or 504 errors on defined routes.
- [ ] Landing page loads without errors.
- [ ] Refreshing any route works; private-route refresh keeps the session.
- [ ] Admin/User/Seller auth and RBAC pass in production.
- [ ] Payment callback and webhook both work and are idempotent.
- [ ] `PAYMENT_CURRENCY` (BDT, Q-32) and exponent config set.
- [ ] `CHECKOUT_SESSION_TTL_MIN=31` configured and Stripe session uses it.

## Related docs

- [../requirements/deployment-requirements.md](../requirements/deployment-requirements.md)
- [environment-variables.md](environment-variables.md)
- [../planning/deployment-checklist.md](../planning/deployment-checklist.md)
- [security.md](security.md)
