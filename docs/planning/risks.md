Purpose: Track technical and delivery risks that could invalidate accepted decisions during implementation.

# Risks

| ID | Risk | Impact | Mitigation | Status |
|---|---|---|---|---|
| R-01 | BetterAuth MongoDB adapter ID behavior differs from the documented `ObjectId` mapping; `sub`↔`_id` conversion or `$lookup` types break | Auth failures, broken joins | **Verify against the installed adapter at build time**; assert `users._id instanceof ObjectId` in a smoke test; keep conversion in one `resolveUser` function (ADR-001) | OPEN |
| R-02 | Q-32 currency unresolved: BDT may be unsupported in Stripe test mode | Payment failures | Verify BDT in Stripe test mode early; `PAYMENT_CURRENCY` single config with USD fallback | OPEN |
| R-03 | MongoDB standalone deployment cannot run transactions | Seller approval/promotion/refund cannot be atomic | Require Atlas replica set; test `withTransaction` in staging | OPEN |
| R-04 | Stripe webhook raw body consumed by JSON middleware | Signature verification fails, silent payment gap | Mount raw parser on webhook route before `express.json()`; integration test with Stripe CLI | OPEN |
| R-05 | Soft-deleted or banned-seller listings leak into public search | Trust and moderation failure | Central query guard `{status:'approved', sellerIsBanned:false, deletedAt:null}`; test negative cases | OPEN |
| R-06 | Lazy stale-order cancellation leaves `pending` orders stuck if no access occurs | UI shows unresolvable orders | Cancel on reserve attempt and order open; admin can view; no cron by design (Q-39) | ACCEPTED trade-off |
| R-07 | Cloudinary private document URLs leak via API responses | PII exposure | Serve documents only through authorized signed URLs; never include raw paths in public DTOs | OPEN |
| R-08 | Gemini quota/latency causes chat timeouts | Poor AI UX | Backend timeout, fallback message, rate limiting, caching of category FAQs | OPEN |
| R-09 | Deployment SPA fallback missing → refresh 404 | Fails grading checklist | Configure host rewrite to `index.html`/App Router fallback; verify every route refresh | OPEN |
| R-10 | Concurrent approvals of same application create duplicate notifications | Data inconsistency | Transaction + `status=pending` guard + partial unique index; `409` on stale request | OPEN |

## Related docs

- [../database/overview.md](../database/overview.md)
- [../architecture/deployment.md](../architecture/deployment.md)
- [progress-tracker.md](progress-tracker.md)
