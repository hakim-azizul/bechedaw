Purpose: Describe the production deployment topology and verification steps required by the brief.

# Deployment

## Topology

| Component | Requirement |
|---|---|
| Client (Next.js) | HTTPS host with SPA/App Router fallback so every route resolves on hard refresh |
| Server (Express) | Node process behind HTTPS reverse proxy; CORS limited to client origin |
| MongoDB | Atlas replica set (transactions for approval, promotion, refund) |
| Stripe | Test-mode Checkout; `success_url` = backend callback; webhook endpoint configured with signing secret |
| Cloudinary | Public listing images; private/restricted document folder |
| Gemini | Backend-only calls |

## Steps

1. Provision MongoDB Atlas replica set, create database user, allow app IPs, set `MONGODB_URI`.
2. Create indexes from [`../database/indexes.md`](../database/indexes.md) including both partial unique indexes.
3. Seed data from [`../database/seed-data.md`](../database/seed-data.md).
4. Deploy server with all server env vars; confirm `/api/health` returns 200.
5. Deploy client with only `NEXT_PUBLIC_*` vars; confirm deep-route refresh works.
6. Configure Stripe webhook `POST /api/payments/webhook` with the signing secret; configure `success_url` to `GET /api/payments/callback?session_id=...`.
7. Verify the three test credentials and a test-mode payment end to end.

## Verification checklist

- [ ] No CORS, 404, or 504 errors on defined routes.
- [ ] Landing page loads without errors.
- [ ] Refreshing any route works; private-route refresh keeps the session.
- [ ] Admin/User/Seller auth and RBAC pass in production.
- [ ] Payment callback and webhook both work and are idempotent.
- [ ] Q-32 currency verified (BDT or USD fallback).

## Related docs

- [../requirements/deployment-requirements.md](../requirements/deployment-requirements.md)
- [environment-variables.md](environment-variables.md)
- [../planning/deployment-checklist.md](../planning/deployment-checklist.md)
