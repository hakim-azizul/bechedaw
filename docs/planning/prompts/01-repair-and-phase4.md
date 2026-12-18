Purpose: Task prompt for repairing docs (Q-59..Q-67) and completing Phase 4.

# CONTEXT
Project: Bechedaw.com, a role-based marketplace for pre-owned goods (Next.js + Express + MongoDB + BetterAuth, Stripe, Cloudinary, Gemini; TypeScript). All work is DOCUMENTATION in `docs/`. NO application code, NO git commands, no files outside `docs/`. The authoritative brief is `docs/requirements/original-brief.md` (read-only, never modify).
Phases 0-3 are done. Binding decisions: every Q-ID with Status ACCEPTED in `docs/planning/open-questions-and-assumptions.md` (Q-01..Q-67; Q-32 currency is OPEN; Q-38 is DEFERRED). Q-59..Q-67 were recorded there but NOT fully applied to the other docs. This task finishes that repair, then completes Phase 4.

# GROUND RULES
1. Markdown only; Mermaid for diagrams. Every file starts with `Purpose:` and ends with `## Related docs`. UTF-8 without BOM.
2. No invented requirements: anything beyond the brief is marked `> ASSUMPTION:` and logged as a Q-ID.
3. Single source of truth: enums and transitions only in `docs/domain/state-machines.md`; field lists only in `docs/database/collections/*.md`; endpoints only in `docs/api/*.md`. Other files link, never restate.
4. Stable, sequential IDs (FR-, NFR-, BR-, API-, UI-, TASK-, Q-). Keep the traceability matrix in sync ("Implemented in" stays empty).
5. EFFICIENCY: read each file at most once, apply all its edits in as few edit/write calls as possible, never re-read after editing. For every repair item: CHECK first, change only if missing or wrong (the task may be run more than once).
6. RELEVANCE RULE (applies to every consistency check): "every BR is referenced by an FR/NFR" is not enough. Read the linked FR/NFR text and confirm it is topically relevant to the rule; fix irrelevant links.
7. After each step run: IDs sequential and unique, every transition has trigger+actor+guard, no dangling references, relative-link check (every markdown link in docs/ resolves). Print a SHORT report table (file | item | already applied / fixed now) and STOP at the gate.

# STEP 0: PROGRESS FILE
Create or read `docs/planning/repair-progress.md` (Purpose line, a table of Steps 1-4 with Status NOT STARTED / IN PROGRESS / DONE, and a "last completed action" line). If it exists, read it and resume at the first step that is not DONE. Update it at the end of every step. Then continue with the first unfinished step.

# STEP 1: DOMAIN + REQUIREMENTS REPAIR
Files: docs/domain/state-machines.md, docs/domain/business-rules.md, docs/requirements/functional-requirements.md, docs/requirements/non-functional-requirements.md, docs/requirements/traceability-matrix.md, docs/domain/roles-and-permissions.md.
Read Q-59..Q-67 first. Verify and apply:
A. Domain behavior (state-machines.md and business-rules.md must reflect all of this):
 1. Payment: a `pending` row is created with the Stripe session (`transactionId = session.id`; `paymentIntentId` in gatewayResponse); `pending -> paid` is a conditional update `{ transactionId, status:'pending' }` (null = already handled); confirmation (payment paid, order confirmed + paymentStatus paid, listing sold, timeline, notifications) runs in ONE MongoDB transaction; a duplicate-key error from the partial unique paid index means a second payment for an already-paid order: refund it, transition `pending -> refunded` with `refundReason=duplicate_payment`; `pending -> failed` on `checkout.session.expired`; auto-refund failure keeps the payment `paid` with `refundError` (needs-attention, retryable); `paid -> refunded` guard covers admin approval, auto-refund from purchasability failure, and duplicate payment.
 2. Refund: every Stripe refund uses idempotency key `refund-<paymentId>`; admin approval executes the refund in the same request; failure leaves the request `approved` with `refundError`, retryable; ship and deliver return 409 while the refund request is `pending` OR `approved` but not executed; `charge.refunded` webhook is an idempotent safety net; listing returns to `approved` only if the order was still `confirmed` (Q-52).
 3. Purchasability re-check uses `reservedBy == buyerId` (NOT time) plus order `pending`, listing `approved`, seller not banned; an amount mismatch (`session.amount_total` vs minor-unit order amount, `session.currency` vs order currency) is a failure (refund path), order located by `orders.sessionId` in OUR database.
 4. One pending order per listing; buyer re-click reuses the order; retry expires the old session first; stale-order cancellation runs BEFORE the reservation attempt; cancel and lazy-cancel retrieve session status first and run confirmation if it is already complete.
 5. Constant `CHECKOUT_SESSION_TTL_MIN = 31`; `reservedUntil` and `orders.expiresAt` = session expiry + 5 min; compensation if order insert or session creation fails after reservation (release reservation, cancel order); card payments only; handlers require `payment_status === 'paid'`.
 6. Stripe/external calls never run inside a DB transaction (commit first, then idempotent Stripe cleanup).
B. FR text fixes (functional-requirements.md):
 1. FR-PAY-07: replace "listing back to `approved` only after success" with "listing outcome follows FR-ORDER-13 (back to `approved` only if the order was still `confirmed`)"; the order/payment state gate is defined in FR-PAY-10; keep the idempotency key sentence here and REMOVE it from FR-PAY-03.
 2. FR-PAY-11: add acceptance criteria: before cancelling call `sessions.expire`; if Stripe reports the session already complete run the confirmation handler instead; lazy cancel retrieves session status first. Add BR-ORDER-13 and BR-EXT-01 to its BR column.
 3. FR-PAY-12: add BR-ORDER-10 and BR-ORDER-11 to its BR column.
 4. FR-AUTH-06: add criteria: issuer AND audience checked, algorithm restricted to the BetterAuth-configured one, only `Authorization: Bearer` read, expired token -> 401 `ERR_AUTH_TOKEN_EXPIRED`, malformed `sub` -> 401 (never 500). Add BR-SEC-02.
 5. FR-AUTH-07 CONTRADICTION: it says "403" but BR-SEC-04 says non-owner access returns 404 and wrong role returns 403, with ownership enforced inside the query filter. Fix FR-AUTH-07, add BR-SEC-04, and fix the same status codes everywhere (docs/api/*.md, conventions.md, docs/domain/roles-and-permissions.md, docs/architecture/security.md; search for IDOR/ownership/403).
 6. FR-ORDER-05 and FR-ORDER-06 (ship/deliver) must state 409 while a refund request is pending or approved-not-executed (Q-53); add if missing.
C. New requirements (create only if an equivalent does not exist; next free IDs; role, BR links, acceptance criteria):
 1. FR (admin): refund "needs attention" list (failed auto-refunds, failed refund executions with `refundError`) and retry.
 2. FR (admin/system): ban propagation: ban/unban writes `users.isBanned` and `listings.sellerIsBanned` in one transaction; after commit the seller's pending orders are cancelled, their sessions expired, and the user's BetterAuth sessions revoked. NOTE: FR-ADMIN-10 is admin-account protection (Q-48), do NOT use it for this.
 3. FR: reservation failure returns `ERR_LISTING_RESERVED` vs `ERR_LISTING_UNAVAILABLE` after re-reading the listing.
 4. ONE NFR-SEC (hardening): Helmet; JSON body size limit; central error handler with the standard error envelope and no stack traces in production; 404 handler; async error propagation via `asyncHandler`; rate limiting that does not rely on in-memory state on serverless (MongoDB-backed store, or a documented limitation); correct `trust proxy`.
 5. NFR-SEC (only if missing): CORS never throws 403, requests without Origin allowed, explicit PUBLIC ROUTES list; includes the brief's "no CORS, 404 or 504 errors in production".
D. BR "Enforced by" fixes (business-rules.md), and keep the FR/NFR "BR" columns bidirectional:
 - BR-SEC-06 -> the new hardening NFR-SEC (remove FR-SEARCH-05, which is search).
 - BR-PAY-13 -> FR-PAY-03, FR-PAY-07, FR-PAY-10, FR-ORDER-08, the new needs-attention FR (remove FR-PAY-06, which is payment history).
 - BR-SEC-03 -> the CORS/public-routes NFR-SEC, FR-PAY-02, FR-PAY-03, FR-SEARCH-01 (remove FR-ORDER-01).
 - BR-SEC-01 -> the validation/NoSQL-injection NFR-SEC plus FR-SEARCH-05.
 - BR-EXT-01 -> FR-ORDER-01, FR-ORDER-07, FR-ADMIN-03, the new ban-propagation FR, the new reservation-error FR.
 - BR-PAY-11 -> FR-PAY-01, FR-PAY-02, FR-PAY-09. BR-SEC-04 -> FR-AUTH-07. BR-SEC-02 -> FR-AUTH-06.
 - BR-PAY-12: delete its last sentence about `checkout.session.expired` (duplicate of BR-PAY-11).
 - Then audit ALL other BRs added for Q-59..Q-67 (BR-ORDER-10..13, BR-PAY-11..14, BR-EXT-01, BR-SEC-*) against the real FR/NFR text.
E. Update the traceability matrix for every new FR/NFR. Run the checks, report, update the progress file, STOP: "STEP 1 done, reply continue".

# STEP 2: DATABASE REPAIR
Files: docs/database/collections/payments.md, orders.md, listings.md (if affected), indexes.md, data-integrity.md, erd.md.
1. payments.md: extension fields `refundError`, `refundReason`, `stripeRefundId`, and `paymentIntentId` (inside gatewayResponse), marked as extensions; `transactionId` = Stripe session id; the `pending` row is created at checkout.
2. orders.md: `sessionId` (extension, used to locate the order in OUR database at callback); `refundRequest.refundError` (extension); invariant `amount === snapshot.price`; `expiresAt`, `buyerContact`, `currency`, timeline `byRole/byUserId`, `refundRequest.decidedBy/adminNote` must be present.
3. indexes.md: add partial unique index on orders `{ listingId }` where `status = 'pending'` with its exact query; an index on orders `{ sessionId }`; keep every existing row; each row states the exact query it serves; fix any stale text index/location index remnants.
4. data-integrity.md: transactions table includes the PAYMENT CONFIRMATION transaction and the BAN transaction; rule that Stripe/external calls never run inside a DB transaction (commit first, then idempotent cleanup; the purchasability re-check is the safety net); after ban commit, cancel the seller's pending orders and expire sessions; `null` from the reservation `findOneAndUpdate` triggers a re-read of the listing to return `ERR_LISTING_RESERVED` vs `ERR_LISTING_UNAVAILABLE`; stale-order cancellation BEFORE the reservation attempt; replace every hard-coded "30 min" with `CHECKOUT_SESSION_TTL_MIN` (31, Stripe minimum is 30); ONE shared money helper (major to minor units with `Math.round`, currency exponent from config; Q-32 still OPEN).
5. erd.md: sync with new fields.
Run the checks (every ERD entity has a file, extensions marked, every index maps to an exact query, links resolve), report, update the progress file, STOP: "STEP 2 done, reply continue".

# STEP 3: API + ARCHITECTURE REPAIR, THEN API COMPLETENESS
Files: docs/api/payment-flow.md, payments.md, orders.md, middleware.md, endpoints-index.md, conventions.md, plus the other resource docs if they cite changed FRs; docs/architecture/deployment.md, security.md, environment-variables.md, auth-architecture.md.
1. payment-flow.md (rewrite sections, keep the sequence diagram consistent): `CHECKOUT_SESSION_TTL_MIN = 31` (no "30min"/"30 min"); checkout creates the `pending` payments row with the Stripe session and has compensation on failure; callback AND webhook locate the order by `orders.sessionId` and compare `session.amount_total` and `session.currency`; confirmation is a conditional update in ONE transaction; duplicate-key => refund that payment; purchasability uses `reservedBy == buyerId`; refunds use idempotency key `refund-<paymentId>`; webhook events `checkout.session.completed`, `checkout.session.expired`, `charge.refunded`; one pending order per listing and buyer re-click reuses the order; retry expires the old session first; cancel/lazy-cancel retrieve session status first; admin approval executes the Stripe refund in the same request with retry on failure; ship/deliver 409 while refund is pending or approved-not-executed. Show the exact conditional-update filters.
2. middleware.md: `validate(schema)` strict (reject unknown keys so role/status/isBanned/price/amount cannot be mass-assigned); explicit coercion so `?field[$ne]=x` cannot reach a Mongo filter; never pass `req.query` to a filter; `verifyJwt` reads only `Authorization: Bearer`, checks issuer AND audience AND algorithm, expired => 401 `ERR_AUTH_TOKEN_EXPIRED` (client refreshes once and retries, so reloading a private route never logs the user out), invalid `sub` => 401 never 500; CORS never throws 403 and allows requests without an Origin; explicit PUBLIC ROUTES list (callback, webhook, public listings/categories/featured) skipping verifyJwt; ownership enforced inside the query filter (order: buyer OR seller OR admin), non-owner 404, wrong role 403; distinct codes `ERR_SELLER_NOT_APPROVED` and `ERR_ACCOUNT_BANNED`; ban revokes BetterAuth sessions; Helmet, `express.json({ limit })`, central error handler, 404 handler, `asyncHandler` in the chain order; rate limiting not in-memory on serverless (MongoDB-backed store or documented limitation) with correct `trust proxy`.
3. endpoints-index.md and resource docs: retry-refund endpoint, admin "needs attention" list, PUBLIC ROUTES list, each with API ID and FR/BR links.
4. deployment.md and environment-variables.md: state where Express runs (serverless or long-running) and its consequences for MongoDB connection reuse, transactions (Atlas replica set), rate limiting, and webhook raw body; add the TTL constant and currency-exponent config.
5. auth-architecture.md: explicitly document how a refresh of a private route keeps the session (token refresh, route guard behavior) and how ban is honored by Next.js guards.
Run the checks (every FR maps to an API ID, every transition maps to an endpoint, every dashboard widget has a data endpoint, links resolve), report, update the progress file, STOP: "STEP 3 done, reply continue".

# STEP 4: PHASE 4 (docs/product/ and docs/design/)
Replace all placeholders with full content.
- docs/product/: overview.md, roles-and-personas.md, user-journeys.md (Mermaid flowcharts), sitemap-and-pages.md, home-page-spec.md, dashboards-spec.md, notifications.md, ai-assistant.md.
- docs/design/: design-principles.md, visual-identity.md, design-tokens.md, components.md, page-layouts.md (ASCII wireframes), dashboard-layouts.md, motion-and-interaction.md, ux-states.md, responsive-and-accessibility.md.
Extra requirements:
- sitemap-and-pages.md: every page in the brief with exact route, allowed roles, unauthorized behavior (pending seller sees a status page; banned user sees a banned page; wrong role sees the Unauthorized page). Include /checkout/[listingId], /terms, payment success and cancel pages, and the Q-31 rule (public /become-seller redirects logged-in users to /dashboard/user/become-seller). Pending sellers use /dashboard/user/* for buyer features (Q-37).
- dashboards-spec.md: each page lists widgets/tables/actions with the API ID that feeds it and the confirmation dialogs required by the brief (delete listing, cancel order, etc.).
- ux-states.md: loading, empty, error, success per page, including payment states (redirecting to Stripe, verifying payment, payment failed, session expired) and the "refund pending" freeze message for sellers.
- visual-identity.md is a PROPOSAL for my approval: a unique identity for Bechedaw.com (must not resemble Bikroy, OLX, eBay or Facebook Marketplace), hex palette with computed WCAG contrast ratios, typography, logo concept, the new X logo (not the Twitter bird) in the footer.
- Equal-height cards and equal image dimensions: specify aspect ratios and Tailwind patterns for listing and category cards.
- Keep the single-source rule: link to state-machines.md and collections docs, never restate enums or field lists.
Final check: every page in the brief has a route, layout, and spec; every UI element that needs data maps to an API ID; links resolve; apply the RELEVANCE RULE to any new requirement links. Update the progress file (all steps DONE) and STOP.

Begin with STEP 0 now.
