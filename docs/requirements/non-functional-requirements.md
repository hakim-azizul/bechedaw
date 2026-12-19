Purpose: Define non-functional requirements with stable NFR-IDs, an owner role, and measurable acceptance criteria.

# Non-functional requirements

> Brief sources: §UI Design Requirements, §Dashboard UI Requirements, §Additional Requirements, §Deployment Guidelines, §Security Requirements (Challenge 1/3). Decisions: [`../planning/open-questions-and-assumptions.md`](../planning/open-questions-and-assumptions.md).

## Security

| ID | Requirement | Owner role | Enforces (BR) | Acceptance criteria |
|---|---|---|---|---|
| NFR-SEC-01 | Price tampering prevention: final amount always read from DB listing snapshot. | System | BR-ORDER-01 | Request with altered `price`/`amount` yields the DB amount; no order stores a client price. |
| NFR-SEC-02 | IDOR prevention across orders, listings, reviews, applications. | System | BR-REVIEW-02, BR-SEC-04 | Cross-user access to another owner's resource returns `404` (non-owner) or `403` (wrong role) per `../domain/roles-and-permissions.md`. |
| NFR-SEC-03 | Role escalation prevention: no client-supplied `role`/`sellerStatus` trusted. | System | BR-AUTH-03 | Payload `role=admin` ignored; BetterAuth `additionalFields.input=false` (Q-30). |
| NFR-SEC-04 | Duplicate payment prevention: idempotent callback + webhook. | System | BR-PAY-02 | Replayed session/event creates no second payment or order confirmation (Q-21). |
| NFR-SEC-05 | Duplicate review prevention via unique `reviews.orderId`. | System | BR-REVIEW-01 | Second review of same order → `409`. |
| NFR-SEC-06 | JWT verification compatible with BetterAuth; checks issuer AND audience; restricts algorithms to BetterAuth-configured one (default EdDSA); short-lived tokens; DB re-check of bans/status; expired → `401 ERR_AUTH_TOKEN_EXPIRED`; invalid `sub` → `401`, never 500 (Q-67). | System | BR-SEC-02, BR-AUTH-04 | Expired token → `401 ERR_AUTH_TOKEN_EXPIRED`; tampered token → `401`; invalid `sub` → `401`; banned user's valid token → `403`. |
| NFR-SEC-07 | XSS prevention on listing text, reviews, comments, and AI output. | System | — | Script payloads escaped/sanitized on render; no `dangerouslySetInnerHTML` on user text. |
| NFR-SEC-08 | Upload validation: `jpg/png` images, `jpg/png/pdf` documents, ≤ 5 MB, MIME sniffing server-side; documents private (Q-91). | System | BR-SELLER-04 | Oversized or wrong-type file → `422`; document URLs require authorization. |
| NFR-SEC-09 | CORS never throws 403; requests without an Origin (Stripe webhook, callback redirect) allowed; explicit PUBLIC ROUTES list (callback, webhook, public listings/categories/featured) never run `verifyJwt`; configured for the deployed client origin only otherwise. No wildcard origin in production; preflight succeeds for allowed origin (Q-67). | System | BR-SEC-03 | CORS accepts requests without Origin; public routes skip JWT verification; production uses specific client origin. |
| NFR-SEC-10 | Rate limiting on auth, checkout, and AI endpoints; uses a MongoDB-backed store because the API is serverless (Q-86); AI limit is stricter for guests (Q-85); set `trust proxy` correctly (Q-67). | System | BR-SEC-06 | Excessive requests → `429` with retry hint; rate-limit store works in the chosen runtime. |
| NFR-SEC-11 | Secrets in env vars only; no keys in client bundle or repo. | System | — | Grep of committed code finds no Stripe/Gemini/MongoDB secrets. |
| NFR-SEC-12 | AI key backend-only; all AI calls proxied; safe data only. | System | — | No provider key in client env; prompt context excludes private fields. |
| NFR-SEC-13 | Regex injection prevention: escape all user-supplied characters before building `$regex` filters (Q-57). | System | BR-SEARCH-02, BR-SEC-01 | Payloads like `.*` or `[` return literal matches; queries cannot scan unintended fields. |
| NFR-SEC-14 | Amount/currency verification at callback/webhook (Q-59): `session.amount_total` must match the minor-unit form of `order.amount`; `session.currency` must match `order.currency`; mismatch counts as purchasability failure and is logged for admin. | System | BR-ORDER-10, BR-PAY-05 | Gateway session with mismatched amount/currency triggers auto-refund and order `cancelled`. |
| NFR-SEC-15 | Payment-row lifecycle (Q-60): `payments` row created `pending` with the session; confirm via conditional `{ transactionId, status:'pending' } -> paid`; confirmation (payment paid, order confirmed + `paymentStatus=paid`, listing sold, timeline, notifications) runs in one MongoDB transaction; duplicate paid index error → refund and set `pending -> refunded` with `refundReason='duplicate_payment'`. | System | BR-PAY-11, BR-PAY-12 | One transaction for confirmation; duplicate payment handled via refund, not a second `paid` row. |
| NFR-SEC-16 | Duplicate-payment refund (Q-60): if the partial unique `paid` index raises a duplicate key error, refund the duplicate via Stripe and set that row `pending -> refunded` with `refundReason='duplicate_payment'`. | System | BR-PAY-12 | No order can reach `refunded` via duplicate; duplicate row is refunded. |
| NFR-SEC-17 | Refund idempotency key + `refundError` (Q-61): every Stripe refund uses idempotency key `refund-<paymentId>-<attemptN>`. Auto-refund failure: order `cancelled`, payment stays `paid` with `refundError`, admin "needs attention" view, retried via endpoint. Admin approval executes refund in same request; failure leaves `refundRequest.status=approved` with `refundError`, retryable; ship/deliver frozen while request is `pending` OR `approved` and unexecuted. | System | BR-PAY-13, BR-PAY-06 | Retry succeeds; failed attempts show admin error without state corruption. |
| NFR-SEC-18 | TTL constant (Q-62): `CHECKOUT_SESSION_TTL_MIN = 31`; `reservedUntil` and `orders.expiresAt` = 10 minutes from the start of the payment (Q-108). Compensation: if order insert or Stripe session creation fails after reservation, release reservation and cancel order in catch path. Card payments only; handlers require `payment_status === 'paid'`. | System | BR-PAY-14, BR-ORDER-03 | Session TTL constant documented; failed checkout leaves no orphan reservation. |
| NFR-SEC-19 | One pending order per listing (Q-63): partial unique index on `orders.listingId` where `status='pending'`; Buy Now by a buyer with an existing pending order reuses that order; retry creates the new session before expiring the old one (Q-72); stale-order cancellation runs BEFORE the reservation attempt. | System | BR-ORDER-12 | No second pending order per listing; reuse or `409`. |
| NFR-SEC-20 | External calls never inside DB transactions (Q-66): commit DB state first, then perform Stripe cleanup with idempotent retries; purchasability re-check is the safety net. | System | BR-EXT-01 | Stripe cleanup idempotent; no lost state on external failure. |
| NFR-SEC-21 | API hardening (Q-67): Helmet; `express.json({ limit })`; central error handler with the standard error envelope and no stack traces in production; 404 handler; async errors reach the error handler (built into Express 5, Q-94). | System | BR-SEC-06 | 500 responses contain no stack trace in production; unknown routes return standard 404 envelope; async errors reach central handler. |
| NFR-SEC-22 | Strict request validation and operator-injection prevention (Q-67): every route validates body/query/params with a strict schema (unknown keys rejected, so role/status/isBanned/price/amount cannot be mass-assigned); all query values are coerced to explicit string/number types; objects such as `?field[$ne]=x` or `{ "$gt": "" }` are rejected before reaching a MongoDB filter; `req.query` is never passed directly to a filter. | System | BR-SEC-01 | A request with `role`, `isBanned`, `status` or `price` in the body of a profile/listing update is rejected (`422`); `?status[$ne]=approved` on a public listing query returns `422` or is ignored, never widening the filter. |
| NFR-SEC-23 | Auth session routing/revocation (Q-74): BetterAuth cookie cache disabled or very short lifetime; Next.js middleware is first filter only (session cookie present); role routing (dashboard, pending-seller status, banned, Unauthorized) is decided in server layouts from DB-backed session/user read. Ban revokes BetterAuth session docs after commit; already-issued JWTs blocked by per-request DB isBanned check. | System | BR-SEC-05 | Role/ban changes take effect on next navigation; revoked/banned sessions cannot access protected routes. |
| NFR-SEC-24 | Open-redirect prevention (Q-80): `next` is accepted only if it is a same-origin relative path starting with a single / and rejects //, URL schemes (e.g. https:), backslashes, and control characters; otherwise ignore and use role landing page. | System | - | Malicious `next` values never redirect off-site; valid internal paths work. |

## Performance

| ID | Requirement | Owner role | Enforces (BR) | Acceptance criteria |
|---|---|---|---|---|
| NFR-PERF-01 | Search/filter/sort/pagination executed in MongoDB, not frontend. | System | BR-SEARCH-01 | Query returns only requested page; no client-side full-dataset fetch. |
| NFR-PERF-02 | Dashboard statistics computed by aggregation pipelines on the backend. | System | — | Client receives final numbers only. |
| NFR-PERF-03 | Skeleton loaders/spinners during auth, listing creation, payment, and data fetch. | All | — | No blank screen while data loads. |
| NFR-PERF-04 | Indexes support search, uniqueness, and filter+sort queries. | System | — | Every query in `../database/indexes.md` has a matching index. |

## Reliability

| ID | Requirement | Owner role | Enforces (BR) | Acceptance criteria |
|---|---|---|---|---|
| NFR-REL-01 | Production server has no CORS, 404, or 504 errors on defined routes. | System | BR-SEC-03 | Smoke test of every indexed endpoint passes on deployed URL. |
| NFR-REL-02 | Refreshing any route does not error; private routes keep the session. | All | — | Hard refresh of `/dashboard/user/orders` stays logged in. |
| NFR-REL-03 | Authentication and authorization work in production for all three roles. | Admin | BR-AUTH-04 | Test credentials for Admin/User/Seller each pass login + guard checks. |
| NFR-REL-04 | Payment works in the deployed environment. | System | BR-PAY-03 | Test-mode Stripe Checkout completes end-to-end on live URL. |
| NFR-REL-05 | Failed API requests show user-friendly errors with a return-home action. | All | — | Error page/banner rendered on `4xx`/`5xx`. |
| NFR-REL-06 | Stripe Checkout works in the deployed environment, including callback and webhook. | System | BR-PAY-02, BR-PAY-03 | Test-mode payment completes on live URL; both verification paths update state idempotently. |

## Usability & compatibility

| ID | Requirement | Owner role | Enforces (BR) | Acceptance criteria |
|---|---|---|---|---|
| NFR-UX-01 | Unique visual identity; not similar to Bikroy/OLX/eBay/Facebook Marketplace or prior modules. | Admin | — | Design review sign-off; palette/typography in `../design/visual-identity.md`. |
| NFR-UX-02 | Consistent button styles, typography, spacing, border radius, shadows; same navbar logo/headings everywhere. | All | — | Design-token checklist passes across all pages. |
| NFR-UX-03 | Equal-height/equal-width cards and equal image dimensions in grids. | All | — | Grid layout spec in `../design/page-layouts.md`. |
| NFR-UX-04 | Appropriate hover effects, smooth scrolling, and Framer Motion/Motion animations; no excessive gradients/clutter. | All | — | Motion spec in `../design/motion-and-interaction.md`. |
| NFR-UX-05 | Confirmation dialogs for deleting listings and cancelling orders. | Buyer / Seller | — | Action cannot complete without explicit confirm. |
| NFR-UX-06 | Proper empty states and loading states in dashboards and listings. | All | — | Every table/section defines both states in `../design/ux-states.md`. |
| NFR-COMPAT-01 | Responsive on mobile, tablet, desktop; hamburger navbar; usable dashboard tables on small screens. | All | — | Breakpoint matrix in `../design/responsive-and-accessibility.md`. |
| NFR-COMPAT-02 | New X logo (not old Twitter bird) in footer. | All | — | Asset check in `../design/components.md`. |

## Operations

| ID | Requirement | Owner role | Enforces (BR) | Acceptance criteria |
|---|---|---|---|---|
| NFR-OPS-01 | ≥ 32 meaningful code commits in total across `web/` and `api/` with descriptive messages (Q-76; the brief says 20 client + 12 server). | System | — | `git log --oneline -- web api` shows ≥ 32, matching `../planning/commit-plan.md`. |
| NFR-OPS-02 | README with project name, purpose, live URL, key features, test credentials for all three roles, npm packages. | System | — | Checklist in `../planning/deployment-checklist.md`. |
| NFR-OPS-03 | Frontend config keys and MongoDB/third-party keys in environment variables. | System | — | `.env.example` files in `../architecture/environment-variables.md`. |
| NFR-OPS-04 | Deployment documentation and checklist completed before submission. | System | — | `../architecture/deployment.md` and `../planning/deployment-checklist.md`. |

## Related docs

- [functional requirements](functional-requirements.md)
- [traceability matrix](traceability-matrix.md)
- [design principles](../design/design-principles.md)
- [security architecture](../architecture/security.md)
