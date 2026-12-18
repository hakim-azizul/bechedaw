Purpose: Track technical and delivery risks that could invalidate accepted decisions during implementation.

# Risks

| ID | Risk | Impact | Mitigation | Status |
|---|---|---|---|---|
| R-01 | BetterAuth MongoDB adapter ID behavior differs from the documented `ObjectId` mapping; `sub`↔`_id` conversion or `$lookup` types break | Auth failures, broken joins | **Verify against the installed adapter at build time**; assert `users._id instanceof ObjectId` in a smoke test; keep conversion in one `resolveUser` function (ADR-001) | OPEN |
| R-02 | Q-32 currency unresolved: BDT may not work in the owner's Stripe test account | Payment failures | BDT test charge on 2026-12-20, before any payment code; `PAYMENT_CURRENCY` single config with USD fallback | OPEN |
| R-03 | MongoDB standalone deployment cannot run transactions | Seller approval/promotion/refund cannot be atomic | Require Atlas replica set; test `withTransaction` in staging | OPEN |
| R-04 | Stripe webhook raw body consumed by JSON middleware | Signature verification fails, silent payment gap | Mount raw parser on webhook route before `express.json()`; integration test with Stripe CLI | OPEN |
| R-05 | Soft-deleted or banned-seller listings leak into public search | Trust and moderation failure | Central query guard `{status:'approved', sellerIsBanned:false, deletedAt:null}`; test negative cases | OPEN |
| R-06 | Lazy stale-order cancellation leaves `pending` orders stuck if no access occurs | UI shows unresolvable orders | Cancel on reserve attempt and order open; admin can view; no cron by design (Q-39) | ACCEPTED trade-off |
| R-07 | Cloudinary private document URLs leak via API responses | PII exposure | Serve documents only through authorized signed URLs; never include raw paths in public DTOs | OPEN |
| R-08 | Gemini quota/latency causes chat timeouts | Poor AI UX | Backend timeout, fallback message, rate limiting, caching of category FAQs | OPEN |
| R-09 | Auth proxy does not carry the session cookie correctly between the two deployments (Q-83) | Private-page refresh logs users out; deployment graded 0 | Prove login + refresh on the live URLs on 2026-12-18, before building auth pages | CLOSED (2026-12-18) |
| R-10 | Concurrent approvals of same application create duplicate notifications | Data inconsistency | Transaction + `status=pending` guard + partial unique index; `409` on stale request | OPEN |
| R-11 | Stripe availability from the owner's country (Q-75) | No payments | Owner has working test keys; if BDT and USD both fail, the brief also allows the SSLCommerz sandbox | REDUCED |
| R-12 | Vercel serverless limits: duration, cold starts, per-instance memory (Q-86) | `504` errors, weak rate limits | Cached DB client, MongoDB-backed limiter, Gemini timeout below the function limit, no work after the response | OPEN |
| R-13 | Six-day schedule; 2026-12-21 carries the whole purchase flow (Q-89) | Missed deadline | Checkout, callback, webhook and order status first; the rest can move to the morning of 2026-12-22; extras are dropped first | OPEN |

## Related docs

- [../database/overview.md](../database/overview.md)
- [../architecture/deployment.md](../architecture/deployment.md)
- [progress-tracker.md](progress-tracker.md)
