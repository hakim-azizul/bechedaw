Purpose: State the production deployment conditions the brief requires, with verifiable criteria.

# Deployment requirements

> Source: [`original-brief.md`](original-brief.md) §Deployment Guidelines, §Payment Integration, §Challenge 3. Env var names: [`../architecture/environment-variables.md`](../architecture/environment-variables.md). Steps: [`../architecture/deployment.md`](../architecture/deployment.md).

NFR IDs are defined only in [non-functional-requirements.md](non-functional-requirements.md); this table maps each brief condition to them.

| NFR | Brief condition | Owner role | Verification |
|---|---|---|---|
| NFR-REL-01 | Server works in production with no CORS, 404, or 504 errors on defined routes. | System | Smoke test all endpoints in `../api/endpoints-index.md` against live URL. |
| NFR-REL-01 | Live link lands without errors. | System | Fresh browser session loads `/` with HTTP 200 and no console errors. |
| NFR-REL-02 | Refreshing any route does not error. | System | Hard-refresh every route in `../product/sitemap-and-pages.md`. |
| NFR-REL-02 | Private-route refresh keeps the session; no redirect to login. | System | Refresh `/dashboard/user/orders`, `/dashboard/seller/listings`, `/dashboard/admin/users` as each role. |
| NFR-REL-03 | Auth and RBAC work in production for Admin, User, Seller. | Admin | Use the three test credentials from README; verify guards and `403` cases. |
| NFR-REL-04, NFR-REL-06 | Payment works in the deployed environment. | System | Complete test-mode Stripe Checkout on live URL; verify callback + webhook. |
| NFR-SEC-09 | CORS restricted to deployed client origin. | System | Preflight from an unknown origin gets no allow-origin header. |
| NFR-SEC-11 | Secrets supplied via environment variables in both deployments. | System | No secrets in build artifacts; `.env.example` present in `web/` and `api/`. |
| NFR-OPS-02 | README with live URL, purpose, features, three test credentials, npm packages. | System | Checklist in `../planning/deployment-checklist.md`. |
| NFR-OPS-04 | Deployment checklist completed before submission. | System | All boxes checked in `../planning/deployment-checklist.md`. |

## Deployment topology

| Component | Platform pattern | Config source |
|---|---|---|
| Client (`web/`, Next.js App Router) | Vercel; proxies `/api/auth/*` to the API (Q-83) | `NEXT_PUBLIC_*` client env vars |
| Server (`api/`, Express modular) | Vercel serverless function (Q-86) | Server env vars only |
| Database | MongoDB Atlas | Connection string in server env only |
| Auth | BetterAuth + MongoDB adapter + JWT plugin | `BETTER_AUTH_*` server env vars |
| Payments | Stripe Checkout test mode, callback + webhook | Stripe keys in server env |
| Documents/images | Cloudinary (public images, private documents) | Cloudinary env vars in server env |
| AI | Google Gemini via backend proxy | Gemini key in server env |

> ASSUMPTION: Q-32 currency is not locked; BDT support in Stripe test mode must be verified before final deployment config.

## Related docs

- [original brief](original-brief.md)
- [non-functional requirements](non-functional-requirements.md)
- [environment variables](../architecture/environment-variables.md)
- [deployment checklist](../planning/deployment-checklist.md)
