Purpose: Pre-submission deployment and submission checklist for Bechedaw.com (Q-76).

# Deployment checklist

## Pre-deploy
- [ ] MongoDB Atlas replica set ready; indexes created from [../database/indexes.md](../database/indexes.md).
- [ ] Seed users/data loaded (see [../database/seed-data.md](../database/seed-data.md)).
- [ ] Stripe test mode keys configured; webhook endpoint secret configured.
- [ ] Cloudinary and Gemini keys configured (API project only).

## Monorepo deployment (Q-76)
- [ ] One GitHub repository contains `web/`, `api/`, `docs/`.
- [ ] Deployment project 1 (web): Root Directory `web/`, build Next.js.
- [ ] Deployment project 2 (api): Root Directory `api/`, run Express.
- [ ] `web` env contains only public vars (e.g. `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`).
- [ ] `api` env contains server secrets/config: `MONGODB_URI`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `BETTER_AUTH_AUDIENCE`, `CLIENT_ORIGIN`, `API_URL`, `PAYMENT_SUCCESS_URL`, Stripe/Cloudinary/Gemini secrets, `PAYMENT_CURRENCY`, `PAYMENT_CURRENCY_EXPONENT`, `CHECKOUT_SESSION_TTL_MIN`, `TRUST_PROXY`, `RATE_LIMIT_STORE`.
- [ ] `web/.env.local` and `api/.env` not committed; `.env.example` files committed.

## Production verification
- [ ] No CORS/404/504 errors on defined routes.
- [ ] Landing loads; hard refresh works on all routes.
- [ ] Private-route refresh keeps session.
- [ ] Admin/User/Seller login and RBAC work.
- [ ] Stripe callback/webhook/payment flow works in test mode.
- [ ] Q-32 currency verified.

## Submission
- [ ] Admin Email provided.
- [ ] Admin Password provided.
- [ ] Live Site Link (web) provided.
- [ ] API live link provided (if required by form/README).
- [ ] GitHub Repository (Server) = same monorepo URL (Q-76).
- [ ] GitHub Repository (Client) = same monorepo URL (Q-76).
- [ ] Root README includes: project name, purpose, live URL, key features, test credentials for all three roles, npm packages used (separately for `web/` and `api/`), and states "`web/` = client (Next.js), `api/` = server (Express)".

## Related docs

- [../architecture/deployment.md](../architecture/deployment.md)
- [../architecture/environment-variables.md](../architecture/environment-variables.md)
- [../requirements/grading-checklist.md](../requirements/grading-checklist.md)
