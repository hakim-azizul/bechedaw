Purpose: Define non-functional requirements with stable NFR-IDs, an owner role, and measurable acceptance criteria.

# Non-functional requirements

> Brief sources: §UI Design Requirements, §Dashboard UI Requirements, §Additional Requirements, §Deployment Guidelines, §Security Requirements (Challenge 1/3). Decisions: [`../planning/open-questions-and-assumptions.md`](../planning/open-questions-and-assumptions.md).

## Security

| ID | Requirement | Owner role | Acceptance criteria |
|---|---|---|---|
| NFR-SEC-01 | Price tampering prevention: final amount always read from DB listing snapshot. | System | Request with altered `price`/`amount` yields the DB amount; no order stores a client price. |
| NFR-SEC-02 | IDOR prevention across orders, listings, reviews, applications. | System | Cross-user access → `403` for every resource in `../domain/roles-and-permissions.md`. |
| NFR-SEC-03 | Role escalation prevention: no client-supplied `role`/`sellerStatus` trusted. | System | Payload `role=admin` ignored; BetterAuth `additionalFields.input=false` (Q-30). |
| NFR-SEC-04 | Duplicate payment prevention: idempotent callback + webhook. | System | Replayed session/event creates no second payment or order confirmation (Q-21). |
| NFR-SEC-05 | Duplicate review prevention via unique `reviews.orderId`. | System | Second review of same order → `409`. |
| NFR-SEC-06 | JWT verification compatible with BetterAuth; checks issuer AND audience; restricts algorithms to BetterAuth-configured one (default EdDSA); short-lived tokens; DB re-check of bans/status; expired → `401 ERR_AUTH_TOKEN_EXPIRED`; invalid `sub` → `401`, never 500 (Q-67). | System | Expired token → `401 ERR_AUTH_TOKEN_EXPIRED`; tampered token → `401`; invalid `sub` → `401`; banned user's valid token → `403`. |
| NFR-SEC-07 | XSS prevention on listing text, reviews, comments, and AI output. | System | Script payloads escaped/sanitized on render; no `dangerouslySetInnerHTML` on user text. |
| NFR-SEC-08 | Upload validation: `jpg/png/pdf`, ≤ 5 MB, MIME sniffing server-side; documents private. | System | Oversized or wrong-type file → `422`; document URLs require authorization. |
| NFR-SEC-09 | CORS never throws 403; requests without an Origin (Stripe webhook, callback redirect) allowed; explicit PUBLIC ROUTES list (callback, webhook, public listings/categories/featured) never run `verifyJwt`; configured for the deployed client origin only otherwise. No wildcard origin in production; preflight succeeds for allowed origin (Q-67). | System | CORS accepts requests without Origin; public routes skip JWT verification; production uses specific client origin. |
| NFR-SEC-10 | Rate limiting on auth, checkout, and AI endpoints; uses a MongoDB-backed store or documents the serverless limitation in deployment.md (Q-67). | System | Excessive requests → `429` with retry hint. |
| NFR-SEC-11 | Secrets in env vars only; no keys in client bundle or repo. | System | Grep of committed code finds no Stripe/Gemini/MongoDB secrets. |
| NFR-SEC-12 | AI key backend-only; all AI calls proxied; safe data only. | System | No provider key in client env; prompt context excludes private fields. |
| NFR-SEC-13 | Regex injection prevention: escape all user-supplied characters before building `$regex` filters (Q-57). | System | Payloads like `.*` or `[` return literal matches; queries cannot scan unintended fields. |
| NFR-SEC-14 | Amount/currency verification at callback/webhook (Q-59): `session.amount_total` must match the minor-unit form of `order.amount`; `session.currency` must match `order.currency`; mismatch counts as purchasability failure and is logged for admin. | System | Gateway session with mismatched amount/currency triggers auto-refund and order `cancelled`. |
| NFR-SEC-15 | Payment-row lifecycle (Q-60): `payments` row created `pending` with the session; confirm via conditional `{ transactionId, status:'pending' } -> paid`; confirmation (payment paid, order confirmed + `paymentStatus=paid`, listing sold, timeline, notifications) runs in one MongoDB transaction; duplicate paid index error → refund and set `pending -> refunded` with `refundReason='duplicate_payment'`. | System | One transaction for confirmation; duplicate payment handled via refund, not a second `paid` row. |
| NFR-SEC-16 | Duplicate-payment refund (Q-60): if the partial unique `paid` index raises a duplicate key error, refund the duplicate via Stripe and set that row `pending -> refunded` with `refundReason='duplicate_payment'`. | System | No order can reach `refunded` via duplicate; duplicate row is refunded. |
| NFR-SEC-17 | Refund idempotency key + `refundError` (Q-61): every Stripe refund uses idempotency key `refund-<paymentId>`. Auto-refund failure: order `cancelled`, payment stays `paid` with `refundError`, admin "needs attention" view, retried via endpoint. Admin approval executes refund in same request; failure leaves `refundRequest.status=approved` with `refundError`, retryable; ship/deliver frozen while request is `pending` OR `approved` and unexecuted. | System | Retry succeeds; failed attempts show admin error without state corruption. |
| NFR-SEC-18 | TTL constant (Q-62): `CHECKOUT_SESSION_TTL_MIN = 31`; `reservedUntil` and `orders.expiresAt` = session expiry + 5 min. Compensation: if order insert or Stripe session creation fails after reservation, release reservation and cancel order in catch path. Card payments only; handlers require `payment_status === 'paid'`. | System | Session TTL constant documented; failed checkout leaves no orphan reservation. |
| NFR-SEC-19 | One pending order per listing (Q-63): partial unique index on `orders.listingId` where `status='pending'`; Buy Now by a buyer with an existing pending order reuses that order; retry expires the old live session first; stale-order cancellation runs BEFORE the reservation attempt. | System | No second pending order per listing; reuse or `409`. |
| NFR-SEC-20 | External calls never inside DB transactions (Q-66): commit DB state first, then perform Stripe cleanup with idempotent retries; purchasability re-check is the safety net. | System | Stripe cleanup idempotent; no lost state on external failure. |
| NFR-SEC-21 | API hardening (Q-67): Helmet; `express.json({ limit })`; central error handler with the standard error envelope and no stack traces in production; 404 handler; async error propagation via `asyncHandler`; rate limiting that does not rely on in-memory state on serverless (MongoDB-backed store, or a documented limitation); correct `trust proxy`. | System | 500 responses contain no stack trace in production; unknown routes return standard 404 envelope; async errors reach central handler. |

## Performance

| ID | Requirement | Owner role | Acceptance criteria |
|---|---|---|---|
| NFR-PERF-01 | Search/filter/sort/pagination executed in MongoDB, not frontend. | System | Query returns only requested page; no client-side full-dataset fetch. |
| NFR-PERF-02 | Dashboard statistics computed by aggregation pipelines on the backend. | System | Client receives final numbers only. |
| NFR-PERF-03 | Skeleton loaders/spinners during auth, listing creation, payment, and data fetch. | All | No blank screen while data loads. |
| NFR-PERF-04 | Indexes support search, uniqueness, and filter+sort queries. | System | Every query in `../database/indexes.md` has a matching index. |

## Reliability

| ID | Requirement | Owner role | Acceptance criteria |
|---|---|---|---|
| NFR-REL-01 | Production server has no CORS, 404, or 504 errors on defined routes. | System | Smoke test of every indexed endpoint passes on deployed URL. |
| NFR-REL-02 | Refreshing any route does not error; private routes keep the session. | All | Hard refresh of `/dashboard/user/orders` stays logged in. |
| NFR-REL-03 | Authentication and authorization work in production for all three roles. | Admin | Test credentials for Admin/User/Seller each pass login + guard checks. |
| NFR-REL-04 | Payment works in the deployed environment. | System | Test-mode Stripe Checkout completes end-to-end on live URL. |
| NFR-REL-05 | Failed API requests show user-friendly errors with a return-home action. | All | Error page/banner rendered on `4xx`/`5xx`. |
| NFR-REL-06 | Stripe Checkout works in the deployed environment, including callback and webhook. | System | Test-mode payment completes on live URL; both verification paths update state idempotently. |

## Usability & compatibility

| ID | Requirement | Owner role | Acceptance criteria |
|---|---|---|---|
| NFR-UX-01 | Unique visual identity; not similar to Bikroy/OLX/eBay/Facebook Marketplace or prior modules. | Admin | Design review sign-off; palette/typography in `../design/visual-identity.md`. |
| NFR-UX-02 | Consistent button styles, typography, spacing, border radius, shadows; same navbar logo/headings everywhere. | All | Design-token checklist passes across all pages. |
| NFR-UX-03 | Equal-height/equal-width cards and equal image dimensions in grids. | All | Grid layout spec in `../design/page-layouts.md`. |
| NFR-UX-04 | Appropriate hover effects, smooth scrolling, and Framer Motion/Motion animations; no excessive gradients/clutter. | All | Motion spec in `../design/motion-and-interaction.md`. |
| NFR-UX-05 | Confirmation dialogs for deleting listings and cancelling orders. | Buyer / Seller | Action cannot complete without explicit confirm. |
| NFR-UX-06 | Proper empty states and loading states in dashboards and listings. | All | Every table/section defines both states in `../design/ux-states.md`. |
| NFR-COMPAT-01 | Responsive on mobile, tablet, desktop; hamburger navbar; usable dashboard tables on small screens. | All | Breakpoint matrix in `../design/responsive-and-accessibility.md`. |
| NFR-COMPAT-02 | New X logo (not old Twitter bird) in footer. | All | Asset check in `../design/components.md`. |

## Operations

| ID | Requirement | Owner role | Acceptance criteria |
|---|---|---|---|
| NFR-OPS-01 | ≥ 20 meaningful client commits and ≥ 12 server commits with descriptive messages. | System | Conventional Commit log in `../planning/commit-plan.md`. |
| NFR-OPS-02 | README with project name, purpose, live URL, key features, test credentials for all three roles, npm packages. | System | Checklist in `../planning/deployment-checklist.md`. |
| NFR-OPS-03 | Frontend config keys and MongoDB/third-party keys in environment variables. | System | `.env.example` files in `../architecture/environment-variables.md`. |
| NFR-OPS-04 | Deployment documentation and checklist completed before submission. | System | `../architecture/deployment.md` and `../planning/deployment-checklist.md`. |

## Related docs

- [functional requirements](functional-requirements.md)
- [traceability matrix](traceability-matrix.md)
- [design principles](../design/design-principles.md)
- [security architecture](../architecture/security.md)
