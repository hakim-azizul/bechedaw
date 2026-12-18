Purpose: List every invariant the system must enforce, with stable BR-IDs and the FR that enforces each one.

# Business rules

> Enums: [state-machines.md](state-machines.md). Field ownership: [`../database/collections/`](../database/collections/). Decisions: [`../planning/open-questions-and-assumptions.md`](../planning/open-questions-and-assumptions.md).

| ID | Invariant | Source / decision | Enforced by |
|---|---|---|---|
| BR-AUTH-01 | `email` is unique across all accounts. | Brief §Registration | FR-AUTH-01, FR-AUTH-04 |
| BR-AUTH-02 | Password: minimum 6 characters, at least one uppercase and one lowercase letter. | Brief §Registration | FR-AUTH-04 |
| BR-AUTH-03 | Client sends only intent (`buy` \| `sell`); `role`/`sellerStatus` derived server-side via `additionalFields.input=false`. | Q-30 | FR-AUTH-02, FR-AUTH-08 |
| BR-AUTH-04 | Express reads `role`, `sellerStatus`, `isBanned` from DB by JWT `sub` on every protected request; JWT `role` is a routing hint only. | Q-40 | FR-AUTH-06, FR-AUTH-10 |
| BR-AUTH-05 | Pending sellers cannot create listings or call seller-only APIs; they see a status page with NID upload. | Brief §Auth 4; Q-05 | FR-AUTH-06, FR-SELLER-02 |
| BR-AUTH-06 | Banned users cannot access the marketplace; listings hidden, not deleted; in-flight orders visible to admin. A banned buyer's own pending orders are cancelled after commit (expire sessions, release reservations) (Q-70). | Q-07, Q-18, Q-70 | FR-ADMIN-03, FR-LIST-01, FR-ADMIN-13 |
| BR-SELLER-01 | Both entry paths create `sellerApplications.status=pending`; register-as-Seller creates it at signup with `nidOrDocument=null`; approval guarded by document presence. | Q-05, Q-44 | FR-AUTH-02, FR-SELLER-01, FR-SELLER-02, FR-SELLER-03, FR-SELLER-08 |
| BR-SELLER-02 | Rejection: register path keeps `role=seller` + `sellerStatus=rejected`; upgrade path keeps `role=user`; both may re-apply. | Q-05 | FR-SELLER-03, FR-SELLER-04 |
| BR-SELLER-03 | Admin promotion sets `role=seller`, `sellerStatus=approved`; an open pending application is closed as `approved` in the same transaction, else an approved record is created. | Q-17, Q-49 | FR-SELLER-05, FR-SELLER-09 |
| BR-SELLER-04 | NID/document is `jpg/png/pdf`, max 5 MB, validated server-side, private/restricted; listing images public. | Q-11 | FR-SELLER-02, FR-SELLER-10 |
| BR-SELLER-05 | A rejected seller may re-apply; newest application decides state; UI "rejected" for `(user, none)` is derived from it, not stored on `users`. | Q-05, Q-07, Q-49 | FR-SELLER-04 |
| BR-SELLER-06 | Approval is one atomic MongoDB transaction (Atlas replica set): target `status=pending` AND `nidOrDocument != null` → application `approved`, user updated, notification created. | Q-49 | FR-SELLER-03, FR-SELLER-05, FR-SELLER-09 |
| BR-SELLER-07 | At most one `pending` application per `userId`; partial unique index; submit/re-apply from all three states requires no pending application. | Q-49 | FR-SELLER-01, FR-SELLER-04, FR-SELLER-08 |
| BR-SELLER-08 | `pending → pending` "Attach document" sets `nidOrDocument` on the pending application; actor is the applicant; duplicate attach without null document returns `409`. | Q-54 | FR-SELLER-10 |
| BR-LIST-01 | Listing is `pending` until admin approval; only `approved` public; `active` is a reporting alias, never stored. | Q-04 | FR-LIST-02, FR-LIST-08, FR-ANALYTICS-03 |
| BR-LIST-02 | Only approved, unbanned sellers create/edit listings. | Brief §Auth 4 | FR-LIST-02, FR-LIST-03 |
| BR-LIST-03 | Price frozen while reserved or confirmed. Content edits on `approved` → `pending`; price/location edits do not. `sold` listings read-only. | Q-22, Q-47 | FR-LIST-03, FR-LIST-12 |
| BR-LIST-04 | `isFeatured` admin-controlled; seller promotion is an unmarked extra. | Q-25 | FR-LIST-06 |
| BR-LIST-05 | Deleting a listing never mutates historical orders; row persists via soft delete so snapshots and reviews remain valid. | Q-10, Q-46 | FR-LIST-04, FR-LIST-11 |
| BR-LIST-06 | Category with attached listings cannot be deleted. | Brief §Manage Categories | FR-LIST-07 |
| BR-LIST-07 | Listing deletion is soft (`deletedAt`), blocked while reserved or an order is `pending \| confirmed \| shipped`; `sold` read-only. | Q-46 | FR-LIST-11 |
| BR-LIST-08 | Editing `approved` content fields returns listing to `pending`; `rejectionReason` cleared on resubmit (`rejected → pending`). | Q-47 | FR-LIST-12 |
| BR-LIST-09 | Admin removal (`approved → rejected`) and seller ban cancel pending orders for the affected listings, expire Stripe sessions, and release reservations; confirmed/shipped orders continue. | Q-51 | FR-ADMIN-11, FR-LIST-08 |
| BR-SEARCH-01 | Search/filter/sort/pagination run as backend MongoDB queries; client never filters loaded data. | Brief Challenge 2 | FR-SEARCH-05 |
| BR-SEARCH-02 | Title/description and location search use escaped, case-insensitive `$regex` with `$or`; every user-supplied character is regex-escaped before building the filter. Partial words must match; no `$text` index. | Q-57 | FR-SEARCH-06 |
| BR-ORDER-01 | `amount` always read from DB listing price; client prices ignored; in v1 `amount === snapshot.price`. | Brief §Payment Requirements; Q-10, B | FR-ORDER-01, FR-PAY-05 |
| BR-ORDER-02 | Order created at checkout before payment and updated after verification. | Q-14 | FR-ORDER-01, FR-PAY-02 |
| BR-ORDER-03 | Checkout atomically reserves via conditional `findOneAndUpdate`; session expiry 30 min, `reservedUntil`/`expiresAt` = expiry + 5 min; `checkout.session.expired` releases early; otherwise lazy expiry. `sold` only after verified payment. | Q-06, Q-39, B | FR-ORDER-02, FR-ORDER-11 |
| BR-ORDER-04 | No payment for cancelled/invalid orders; at most one successful payment per order. | Brief §Payment Requirements; Q-43 | FR-PAY-01, FR-ORDER-07 |
| BR-ORDER-05 | Each status change appends a timeline entry with `byRole`/`byUserId`; `deliveredBy`/`deliveredAt` recorded. | Q-16, B | FR-ORDER-05, FR-ORDER-06 |
| BR-ORDER-06 | `buyerId != listing.sellerId`; checkout requires listing `approved`, not reserved by another, seller not banned. | Q-45 | FR-ORDER-01, FR-ORDER-10 |
| BR-ORDER-07 | Whenever an order is cancelled (buyer cancel, lazy stale, admin removal, seller ban) expire `stripe.checkout.sessions.expire(sessionId)` and release the reservation. Callback/webhook re-checks order `pending`, listing `approved`, seller not banned, reservation held by buyer; on failure record `paid`, auto-refund, order `cancelled`, `paymentStatus=refunded`. | Q-50 | FR-PAY-11, FR-PAY-12 |
| BR-ORDER-08 | One refund request per order; while `refundRequest.status=pending`, ship/deliver return `409`; `rejected` is final. | Q-53 | FR-ORDER-14, FR-ORDER-08 |
| BR-ORDER-09 | Retry extends `reservedUntil` and `expiresAt` to new session expiry + 5 min only while reservation is held by this buyer and unexpired; otherwise re-acquire atomically, `409` if another buyer holds it. | Q-56 | FR-PAY-14 |
| BR-ORDER-10 | Amount/currency verification at callback/webhook (Q-59/Q-68): locate order via `payments.transactionId` (= session id) then `payments.orderId` (never `orders.sessionId` for lookup); `session.amount_total` must match minor-unit `order.amount` (`Math.round(amount * 10 ** exponent)`, config exponent) and `session.currency` must match `order.currency`; mismatch is purchasability failure and logged for admin. | Q-59, Q-68, Q-71 | FR-PAY-12 |
| BR-ORDER-11 | Purchasability re-check uses `reservedBy == buyerId` (not time) and requires buyer `isBanned=false` in addition to seller not banned (Q-64/Q-70). | Q-64, Q-70 | FR-PAY-12 |
| BR-ORDER-12 | One pending order per listing (Q-63): partial unique index on `orders.listingId` where `status='pending'`. Buy Now by a buyer who already has a pending order reuses that order; retry expires the old live session before creating the new one; stale-order cancellation runs BEFORE the reservation attempt. | Q-63 | FR-ORDER-01, FR-ORDER-11 |
| BR-ORDER-13 | Cancel and lazy-cancel race (Q-65): before cancelling call `sessions.expire`; if Stripe says the session is already complete, run the confirmation handler instead of cancelling. Lazy cancel retrieves session status first. | Q-65 | FR-ORDER-07, FR-PAY-11 |
| BR-ORDER-14 | When a stale pending order is cancelled, its `pending` payment row becomes `failed`; retry: if `expire(oldSession)` reports session already complete, run confirmation handler instead of creating a new session (Q-71c/d). | Q-71 | FR-PAY-11, FR-PAY-14 |
| BR-ORDER-15 | Seller-facing lists and seller dashboard counts show only orders not `pending` (unpaid); revenue and order counters count only paid, non-refunded payments (Q-71g). | Q-71 | FR-ORDER-03, FR-ANALYTICS-01, FR-ANALYTICS-02 |
| BR-PAY-11 | Payment row lifecycle (Q-60): a `payments` row is created `pending` together with the Stripe session (`transactionId = session.id`, `paymentIntentId` stored in `gatewayResponse`); confirm via conditional `{ transactionId, status:'pending' } -> paid` (null result = already handled); `checkout.session.expired` sets that attempt `pending -> failed`. | Q-60 | FR-PAY-02, FR-PAY-12 |
| BR-PAY-12 | Duplicate-payment refund (Q-60): if the partial unique `paid` index raises a duplicate key error, treat it as a second payment for an already-paid order: refund it via Stripe, set that row `pending -> refunded` with `refundReason='duplicate_payment'`; add this transition to the Payment state machine. `checkout.session.expired` sets that attempt `pending -> failed`. | Q-60 | FR-PAY-02, FR-PAY-04, FR-PAY-09 |
| BR-PAY-13 | Refund idempotency key + `refundError` (Q-61): every Stripe refund uses idempotency key `refund-<paymentId>`. Auto-refund failure: order `cancelled`, payment stays `paid` with `refundError`, appears in admin "needs attention", retried via endpoint. Admin approval executes the Stripe refund in the same request; on failure `refundRequest.status` stays `approved` with `refundError` and can be retried. Ship/deliver stay frozen while request is `pending` OR `approved` and not yet executed. `charge.refunded` webhook is an idempotent safety net completing DB state. | Q-61 | FR-PAY-03, FR-PAY-07, FR-PAY-10, FR-ORDER-08, FR-ADMIN-12 |
| BR-PAY-14 | CHECKOUT_SESSION_TTL_MIN = 31 (Q-62): constant `CHECKOUT_SESSION_TTL_MIN = 31`; `reservedUntil` and `orders.expiresAt` = session expiry + 5 min. Compensation: if order insert or Stripe session creation fails after the reservation, release the reservation and cancel the order in the catch path. Card payments only (`payment_method_types: ['card']`); require `payment_status === 'paid'` in handlers. | Q-62 | FR-PAY-01 |
| BR-PAY-15 | Conditional confirmation transaction (Q-69): in ONE MongoDB tx (1) payments `{transactionId,status:'pending'}->paid` (no match=no-op), (2) listings conditional sold+clear reservation (reservedBy==buyerId, approved, not banned, not deleted) matchedCount 0 => abort, (3) orders pending->confirmed+paymentStatus paid+timeline matchedCount 0 => abort, (4) notifications. On abort run purchasability-failure path after tx. | Q-69 | FR-PAY-02, FR-PAY-12 |
| BR-PAY-16 | Admin needs-attention view (Q-71f): payments with `refundError != null` (status `paid`, or `pending` for duplicate-payment case) plus orders with `refundRequest.status='approved'` and `refundRequest.refundError != null`; surfaced by FR-ADMIN-12. | Q-71 | FR-ADMIN-12, NFR-SEC-17 |
| BR-PAY-01 | `transactionId` unique for every payment record. | Brief §Payment Requirements | FR-PAY-04 |
| BR-PAY-02 | Callback/webhook idempotent; no duplicate successful payment or duplicate confirmation. | Q-21 | FR-PAY-02, FR-PAY-03 |
| BR-PAY-03 | Payment responses verified server-side with Stripe API before status updates. | Brief §Payment Requirements; Q-21 | FR-PAY-02, FR-PAY-03 |
| BR-PAY-04 | `payments.method` is `stripe`. | Q-13, Q-21 | FR-PAY-04 |
| BR-PAY-05 | Amounts are numbers in major units, converted to minor units only at gateway boundary; single currency config (Q-32 OPEN). | Q-32 | FR-PAY-05 |
| BR-PAY-06 | Refund request follows `pending → approved \| rejected` (buyer creates, admin decides); eligible before `delivered` or within 3 days when `deliveredBy=seller`. Order/payment become `refunded` only after Stripe success; failure changes nothing and shows admin error. | Q-08, Q-41, Q-42 | FR-ORDER-08, FR-ORDER-12, FR-PAY-10 |
| BR-PAY-07 | Webhook verifies `stripe-signature` against raw body; raw parser mounted before JSON parser. | Q-42 | FR-PAY-08 |
| BR-PAY-08 | One payment record per attempt; `failed` terminal; partial unique index allows at most one `status=paid` payment per order. | Q-43 | FR-PAY-02, FR-PAY-04, FR-PAY-09 |
| BR-PAY-09 | Listing returns to `approved` after refund ONLY when the order was still `confirmed`; refunds from `shipped`/`delivered` leave it `sold`. | Q-52 | FR-PAY-10, FR-ORDER-13 |
| BR-PAY-10 | `orders.paymentStatus` changes only on terminal outcomes (`paid`, `failed`, `refunded`), never on a new `pending` record. | Q-55 | FR-PAY-13 |
| BR-REVIEW-01 | Review requires `status=delivered`; unique `orderId` — one per order. | Brief §Important Notes | FR-REVIEW-01, FR-REVIEW-02 |
| BR-REVIEW-02 | Only order buyer may review; no IDOR via payload/route. | Brief §Auth 4, Challenge 3 | FR-REVIEW-01 |
| BR-REVIEW-03 | Trust score = average rating (1 decimal) + count via aggregation, not stored. | Q-09 | FR-REVIEW-05 |
| BR-REVIEW-04 | Testimonials from reviews with `rating >= 4`; hidden when none. | Q-20 | FR-REVIEW-06 |
| BR-NOTIF-01 | Toasts plus persisted notifications for listing decision, application decision, order placed, payment success, order status change. | Brief §Notifications; Q-34 | FR-NOTIF-01, FR-NOTIF-02, FR-NOTIF-03, FR-NOTIF-04, FR-NOTIF-05, FR-NOTIF-06 |
| BR-NOTIF-02 | Bell/unread count from `notifications`. | Q-34 | FR-NOTIF-07 |
| BR-NOTIF-03 | Seller `order_placed` fires at `pending → confirmed`, not at order creation; refund decisions use `order_status`. | Q-58 | FR-NOTIF-08 |
| BR-ADMIN-01 | Admin bans/unbans via `isBanned` with optional `banReason`/`bannedAt`; `listings.sellerIsBanned` synced in same transaction. | Q-07, Q-18, Phase 2 req 1 | FR-ADMIN-02, FR-ADMIN-03 |
| BR-ADMIN-02 | "Verify accounts" = application approval + listing moderation; no `verified` field. | Q-19 | FR-SELLER-03, FR-ADMIN-04 |
| BR-ADMIN-03 | Admin accounts cannot be banned, suspended, or demoted; no self-ban or admin-on-admin ban. | Q-48 | FR-ADMIN-10, FR-ADMIN-02 |
| BR-DATA-01 | Eight business collections plus BetterAuth internal collections; hash in `account`, not `users.password`. | Q-01, Q-29 | FR-AUTH-09 |
| BR-DATA-02 | Payment history visible in user/seller/admin dashboards; snapshots survive soft delete. | Brief §Payment Requirements; Q-10, Q-46 | FR-PAY-06 |
| BR-EXT-01 | External Stripe calls never run inside a DB transaction (Q-66); commit DB state first, then perform Stripe cleanup (expire sessions, refunds) with idempotent retries; purchasability re-check is the safety net. Ban/unban transaction writes `users.isBanned` and `listings.sellerIsBanned`; after commit it cancels the seller's pending orders AND the banned user's own pending buyer orders, expires sessions, releases reservations (Q-51/Q-70). Reservation `null` result: re-read listing to return `ERR_OWN_LISTING`, `ERR_LISTING_RESERVED`, or `ERR_LISTING_UNAVAILABLE` (Q-45/Q-71). | Q-66, Q-70, Q-71 | FR-ORDER-01, FR-ORDER-07, FR-ADMIN-03, FR-ADMIN-13, FR-ORDER-15 |
| BR-SEC-01 | Query/body/params are used only after `validate(schema)`; schemas are strict (reject unknown keys, so role/status/isBanned/price/amount cannot be mass-assigned); all query values are coerced to explicit string/number; never pass `req.query` to a Mongo filter (Q-67). | Q-67 | NFR-SEC-22, NFR-SEC-13, FR-SEARCH-05 |
| BR-SEC-02 | `verifyJwt` reads only `Authorization: Bearer`; checks issuer AND audience; restricts algorithms to the BetterAuth-configured one (default EdDSA); expired → `401 ERR_AUTH_TOKEN_EXPIRED` (client refreshes once and retries); invalid `sub` → `401`, never 500 (Q-67). | Q-67 | FR-AUTH-06, NFR-SEC-06 |
| BR-SEC-03 | CORS never throws 403 and requests without an Origin (Stripe webhook, callback redirect) are allowed; add an explicit PUBLIC ROUTES list (callback, webhook, public listings/categories/featured) that never run `verifyJwt` (Q-67). | Q-67 | NFR-SEC-09, FR-PAY-02, FR-PAY-03, FR-SEARCH-01 |
| BR-SEC-04 | Ownership is enforced inside the query filter (`{ _id, buyerId }`), with per-resource predicates (order: buyer OR seller OR admin); non-owners get 404, wrong role gets 403. Machine codes `ERR_SELLER_NOT_APPROVED` and `ERR_ACCOUNT_BANNED` are returned distinctly (Q-67). | Q-67 | FR-AUTH-07 |
| BR-SEC-05 | Banning also revokes the user's BetterAuth sessions; Next.js route guards must honor `isBanned` (Q-67). | Q-67 | FR-ADMIN-02, FR-ADMIN-03, FR-ADMIN-13 |
| BR-SEC-06 | Add Helmet, `express.json({ limit })`, a central error handler, a 404 handler, and an `asyncHandler` wrapper in the chain order (Q-67). Rate limiting must not rely on in-memory state if the server is serverless: use a MongoDB-backed store or document the limitation in deployment.md; set `trust proxy` correctly (Q-67). | Q-67 | NFR-SEC-21, NFR-SEC-10 |

> ASSUMPTION: BR-PAY-05 depends on Q-32 (OPEN). BR-ORDER-07's session expiration and BR-PAY-09's listing rule extend the brief per Q-50/Q-52.

## Related docs

- [state-machines.md](state-machines.md)
- [roles-and-permissions.md](roles-and-permissions.md)
- [functional requirements](../requirements/functional-requirements.md)
- [traceability matrix](../requirements/traceability-matrix.md)
