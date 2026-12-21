Purpose: Define every functional requirement by module, with a stable FR-ID, owner role, enforced BR-IDs, and testable acceptance criteria.

# Functional requirements

> Enums/states: [`../domain/state-machines.md`](../domain/state-machines.md). Permissions: [`../domain/roles-and-permissions.md`](../domain/roles-and-permissions.md). Invariants: [`../domain/business-rules.md`](../domain/business-rules.md). Decisions: [`../planning/open-questions-and-assumptions.md`](../planning/open-questions-and-assumptions.md).
> "Owner role" is the actor accountable for the requirement; "System" means backend/background behavior. Routes are indexed in [`../product/sitemap-and-pages.md`](../product/sitemap-and-pages.md) (Phase 4).

## Auth

| ID | Requirement | Owner role | Enforces | Acceptance criteria |
|---|---|---|---|---|
| FR-AUTH-01 | Register as Buyer via `POST /api/auth/register` with `intent=buy`; `role=user`, active immediately. | Visitor | BR-AUTH-01, BR-AUTH-02 | Register form cannot be submitted without a selected profile image of valid type and size (Q-91; applies to both intents). Email unique → `409`; invalid password → `422`; success → `201` and session cookie. |
| FR-AUTH-02 | Register with Sell intent; server derives `role=seller`, `sellerStatus=pending`, captures `businessName`; creates pending application with `nidOrDocument=null` (Q-44). | Visitor | BR-AUTH-03, BR-SELLER-01 | Client-sent `role` refused (`422`, Q-67); application `status=pending` with null document; login succeeds; seller APIs return `403` until approved. |
| FR-AUTH-03 | Login, logout, and session persistence across reloads, using a first-party cookie through the auth proxy (Q-83). | All | — | `POST /api/auth/login` → `200`; reload private route keeps session; logout clears it → `401` afterward. |
| FR-AUTH-04 | Validate email uniqueness and password (min 6, upper + lower); show success/error messages. | System | BR-AUTH-01, BR-AUTH-02, BR-SEC-02 | Same rules on client and server; rejection names the failed rule. |
| FR-AUTH-05 | Google social login — DEFERRED (Q-38), not in v1. If added later, Google signup creates `role=user` and selling requires Become a Seller. | Visitor | — | No Google button in v1; deferred scope recorded in Q-38. |
| FR-AUTH-06 | JWT verification middleware + role checks on protected APIs. Only `Authorization: Bearer` read; issuer AND audience checked; algorithm restricted to the BetterAuth-configured one (default EdDSA); expired token → `401 ERR_AUTH_TOKEN_EXPIRED` (client refreshes once and retries, so reloading a private route never logs the user out); invalid `sub` → `401`, never 500. | System | BR-AUTH-04, BR-AUTH-05, BR-SEC-02 | Bearer token verified; `sellerStatus`/`isBanned` re-read from DB each request; wrong role → `403`. |
| FR-AUTH-07 | Prevent IDOR: users cannot access another user's orders, listings, reviews, or applications. Ownership enforced inside the query filter (`{ _id, buyerId }`, per-resource predicates; order: buyer OR seller OR admin); non-owner → `404` (no existence leak), wrong role → `403`. | System | BR-REVIEW-02, BR-SEC-04 | Manipulated route/payload to another `userId` → `404` (non-owner) or `403` (wrong role); no resource enumeration. |
| FR-AUTH-08 | Derive `role`/`sellerStatus` from server intent; BetterAuth `additionalFields.input=false`. | System | BR-AUTH-03 | Payload containing `role=admin` never takes effect: it is refused with `422` (Q-67); stored role matches intent only. |
| FR-AUTH-09 | BetterAuth storage topology: user model `users`; internal `session`, `account`, `verification`, `jwks`; hash in `account`, not `users.password`. | System | BR-DATA-01 | `users` has no password hash; auth collections excluded from the eight business collections. |
| FR-AUTH-10 | DB-authoritative authorization: Express resolves `role`, `sellerStatus`, `isBanned` by JWT `sub` on every protected request (Q-40). | System | BR-AUTH-04, BR-AUTH-05 | JWT `role` never consulted for access decisions; a role downgrade or ban takes effect on the next request without token refresh. |
| FR-AUTH-11 | Profile management: view own profile; update name, profile image, phone and address. Sellers also see and update business name and description. | All | BR-AUTH-03 | Changes persist after refresh; `role`, `sellerStatus`, `isBanned` in the payload → `422`. |

## Seller flow

| ID | Requirement | Owner role | Enforces | Acceptance criteria |
|---|---|---|---|---|
| FR-SELLER-01 | Submit seller application from one shared form at `/become-seller` and `/dashboard/user/become-seller`; guard: no existing `pending` application. | User | BR-SELLER-01, BR-SELLER-07 | One component; logged-in visitor on public route redirected to dashboard route (Q-31); submit with an existing pending application → `409`; otherwise application `status=pending`. |
| FR-SELLER-02 | Pending seller status page with NID/document upload; shows current application status. | Seller | BR-AUTH-05, BR-SELLER-01, BR-SELLER-04 | File validation `jpg/png/pdf` ≤ 5 MB server-side; private storage; no listing creation before approval. |
| FR-SELLER-03 | Admin approves or rejects pending applications; rejection keeps role per entry path. | Admin | BR-SELLER-02, BR-ADMIN-02, BR-SELLER-06, BR-SELLER-01 | Approval requires target `status=pending` AND `nidOrDocument != null`; approve → register path `sellerStatus=approved`, upgrade path `role=seller`; reject → register path keeps seller role/rejected, upgrade path stays `role=user`; notification queued. |
| FR-SELLER-04 | Re-apply after rejection with a new application record. | Buyer (User or Seller) | BR-SELLER-05, BR-SELLER-02, BR-SELLER-07 | New `sellerApplications` row; prior rejection retained in history. |
| FR-SELLER-05 | Admin promotes an existing user to seller, including from `(seller, pending)` and `(seller, rejected)`. | Admin | BR-SELLER-03, BR-SELLER-06 | `role=seller`, `sellerStatus=approved`; an open pending application is closed as `approved` with `reviewedBy`/`reviewedAt`, otherwise a new approved record is created. |
| FR-SELLER-06 | Seller dashboard guard: only `sellerStatus=approved` enters `/dashboard/seller`; pending/rejected see status page. | Seller | BR-AUTH-05 | Direct URL by pending seller → status page, no seller data returned from API. |
| FR-SELLER-07 | Admin suspends/bans an approved seller; listings hidden, in-flight orders retained. | Admin | BR-ADMIN-01 | `isBanned=true` hides public listings via query guard; admin order views still include them. |
| FR-SELLER-08 | Application approval guard: `nidOrDocument != null`; admin lists show an "Incomplete" badge while missing (Q-44). | Admin | BR-SELLER-01, BR-SELLER-07 | Approve with null document → `409`; list row shows badge; after upload the badge clears and approval succeeds. |
| FR-SELLER-09 | Atomic seller approval/promotion (Q-49): application update, user role/`sellerStatus` update, and notification are one MongoDB transaction on an Atlas replica set. | System | BR-SELLER-06, BR-SELLER-03 | Partial failure rolls back all three writes; concurrent approver sees a stale `status` and gets `409`; no orphan approved application or notification. |
| FR-SELLER-10 | Attach document (Q-54): `pending → pending` transition sets `nidOrDocument` on the pending application; same for `(user, none)` applications created without a document. | User / Seller | BR-SELLER-08, BR-SELLER-04 | Attach with non-null document → `409`; validated private upload; approval guard then passes. |

## Listings

| ID | Requirement | Owner role | Enforces | Acceptance criteria |
|---|---|---|---|---|
| FR-LIST-01 | Browse public marketplace; only approved, non-banned seller listings appear. | All | BR-LIST-01, BR-AUTH-06 | Rejected/pending/banned-seller listings never in public results. |
| FR-LIST-02 | Create listing (Title, Description, Category, Condition, Price, Location, Images) saved as `pending`. | Seller | BR-LIST-01, BR-LIST-02 | Approved seller only; server validates category, price, images; created `status=pending`. |
| FR-LIST-03 | Edit listing details/images; price frozen while reserved or confirmed. | Seller | BR-LIST-02, BR-LIST-03 | Price change with active reservation or confirmed order → `409`; snapshot remains authoritative; `sold` listings are read-only. |
| FR-LIST-04 | Delete own listing; historical orders unaffected. | Seller | BR-LIST-05 | Soft-deleted listing removed from public; user and admin order detail still shows snapshot fields. |
| FR-LIST-05 | View listing details and increment `views`. | All | BR-LIST-01, BR-LIST-03 | Detail shows image, title, description, price, condition, category, seller location. `views` increments only on successful public detail view of an `approved` listing and never for owner or admin; no dedup in v1 (Q-82b, rate-limited). Owner/admin may preview pending/rejected via optionalAuth (Q-82a). |
| FR-LIST-06 | Home Featured Listings from `isFeatured` approved listings with skeleton loader and empty state. | Admin | BR-LIST-04 | Only admin toggles `isFeatured`; card shows image, title, short description, price, category, condition badge, location, View Details. |
| FR-LIST-07 | Full category CRUD (`name`, `description`, `image`, `isActive`); deletion blocked when listings attached. | Admin | BR-LIST-06 | Delete category with listings → `409`; active categories drive popular-category cards. |
| FR-LIST-08 | Moderate listings: approve, reject, feature/unfeature, remove inappropriate. | Admin | BR-LIST-01, BR-ADMIN-02, BR-LIST-09 | Each action emits the defined transition and notification; removed listing retained for history. |
| FR-LIST-09 | Category page and browse page presentation with equal-height cards and grid layout. | All | — | Uses same card component as home; responsive grid. |
| FR-LIST-10 | Wishlist add/remove and wishlist page `/dashboard/user/wishlist`. | Buyer (User or Seller) | — | `users.wishlist` holds listing IDs; count appears in user dashboard overview. |
| FR-LIST-11 | Soft-delete listings via `deletedAt`; block while reserved or an order is `pending \| confirmed \| shipped`; `sold` listings read-only (Q-46). | Seller / Admin | BR-LIST-05, BR-LIST-07 | Delete with active reservation or in-flight order → `409`; deleted row remains queryable for orders/reviews; public search excludes it. |
| FR-LIST-12 | Re-moderation on edit (Q-47): content edits on `approved` listing → `pending`; price/location edits do not; `rejected → pending` on resubmit with `rejectionReason` cleared. | Seller | BR-LIST-03, BR-LIST-08 | Editing title/description/images/category/condition returns `pending`; price/location-only edit keeps `approved`; resubmitted rejected listing returns to `pending`. |

## Search

| ID | Requirement | Owner role | Enforces | Acceptance criteria |
|---|---|---|---|---|
| FR-SEARCH-01 | Search over listing `title` and `description`. | All | BR-SEARCH-01, BR-SEC-03 | Backend query using escaped regex (FR-SEARCH-06); no frontend filtering. |
| FR-SEARCH-02 | Filters: category, min/max price, condition, location. | All | BR-SEARCH-01 | Each filter maps to a MongoDB operator in [`../api/listings.md`](../api/listings.md). |
| FR-SEARCH-03 | Sorting: price low→high, price high→low, newest, popularity (`views`). | All | BR-SEARCH-01 | Sort applied in MongoDB before pagination. |
| FR-SEARCH-04 | Pagination with at least two pages of results. | All | BR-SEARCH-01 | `page`, `limit`, `total`, `totalPages` returned; seeded data spans ≥ 2 pages. |
| FR-SEARCH-05 | All search/filter/sort/pagination handled by backend API queries. | System | BR-SEARCH-01, BR-SEC-01 | No client-side `filter()`/`sort()` over fetched results; API returns only requested page. |
| FR-SEARCH-06 | Escaped case-insensitive `$regex` search on title/description (`$or`) and location; partial words match (Q-57). | System | BR-SEARCH-02 | Regex metacharacters in user input are escaped before query build; injection payloads return literal matches; no `$text` index. |

## Orders

| ID | Requirement | Owner role | Enforces | Acceptance criteria |
|---|---|---|---|---|
| FR-ORDER-01 | Buy Now -> protected `/checkout/[listingId]`; create `pending`, `unpaid` order before payment; one pending order per listing enforced by partial unique index on `orders.listingId` where `status='pending'` (Q-63). If buyer already has a non-stale pending order for listing and its current session is still open, return 200 with same `checkoutUrl`; otherwise use retry flow; never create a second order (Q-75). | Buyer (User or Seller) | BR-ORDER-01, BR-ORDER-02, BR-ORDER-12, BR-ORDER-14, BR-ORDER-06, BR-EXT-01 | Order exists before gateway call; duplicate Buy Now reuses existing pending order/open session. |
| FR-ORDER-02 | Atomic reservation via conditional `findOneAndUpdate`; `reservedUntil` = 10 minutes from the start of the payment (Q-39/Q-108). | System | BR-ORDER-03, BR-ORDER-14, BR-ORDER-16 | Second buyer receives `409`; `checkout.session.expired` releases early; otherwise lazy expiry without cron; snapshot stored on order. |
| FR-ORDER-03 | My Orders for user, My Purchases for seller, My Sales, and admin order list. | Buyer / Seller / Admin | BR-AUTH-06, BR-ORDER-15 | Each list scoped by `buyerId`/`sellerId`; seller-facing lists show only orders not `pending` (unpaid); shows order id, listing title, amount, payment status, order status. |
| FR-ORDER-04 | Order detail with listing, seller info, amount, payment status, and timeline. | Buyer / Seller / Admin | BR-ORDER-05 | Timeline entry per status change with timestamp and actor; `deliveredBy` shown when delivered. |
| FR-ORDER-05 | Seller marks order `shipped`. | Seller | BR-ORDER-05 | Only listing owner; guard `status=confirmed`; returns `409` while a refund request is `pending` or `approved`-not-executed (Q-53/Q-61); unlocks buyer's Mark as Delivered action. |
| FR-ORDER-06 | Buyer or seller marks order `delivered` and records `deliveredBy`. | Buyer / Seller | BR-ORDER-05 | Guard `status=shipped`; returns `409` while a refund request is `pending` or `approved`-not-executed (Q-53/Q-61); timeline entry appended; review action appears for buyer. |
| FR-ORDER-07 | Buyer cancels unpaid order; admin sees cancellation. | Buyer | BR-ORDER-04, BR-ORDER-13, BR-EXT-01 | Confirmation dialog; cancellation with a paid payment → `409`; reservation released. |
| FR-ORDER-08 | Buyer requests refund via `pending → approved \| rejected` machine; admin decides. | Buyer / Admin | BR-PAY-06, BR-ORDER-08, BR-PAY-13 | `refundRequest` subdocument populated; request before `delivered` or within the Q-41 window; order/payment change only after Stripe refund succeeds. |
| FR-ORDER-09 | Download receipt for paid orders. | Buyer | BR-DATA-02 | Button appears only when `paymentStatus=paid`; PDF variant is an unmarked extra. |
| FR-ORDER-10 | Checkout preconditions (Q-45): `buyerId != listing.sellerId`, listing `approved`, not reserved by another buyer, seller `isBanned=false`. | Buyer / System | BR-ORDER-06 | Self-purchase → `409`; reserved-by-other → `409`; banned-seller listing cannot be checked out. |
| FR-ORDER-11 | Lazy stale-pending cleanup (Q-39): cancel `pending` orders with expired reservation and no paid payment when anyone reserves the listing the buyer opens the order, or the seller edits or deletes the listing (Q-108). | System | BR-ORDER-03, BR-ORDER-12, BR-ORDER-16 | No cron job; stale order resolved on access; timeline entry recorded. |
| FR-ORDER-12 | Post-delivery refund window (Q-41): if `deliveredBy=seller`, buyer may request within 3 days; if `deliveredBy=buyer`, no refund after delivery. | Buyer / Admin | BR-PAY-06 | Request after 3 days or after buyer-confirmed delivery → `409`; adds `delivered → refunded` transition. |
| FR-ORDER-13 | Refund listing outcome (Q-52): listing returns to `approved` only if order was `confirmed`; refunds from `shipped`/`delivered` keep it `sold`. | System | BR-PAY-09 | Refund from confirmed order → listing `approved`; from shipped/delivered → listing remains `sold`; no new listing created automatically. |
| FR-ORDER-14 | Refund-request freeze (Q-53): while `refundRequest.status=pending`, ship/deliver return `409`; one request per order; `rejected` final. | Seller / Buyer / System | BR-ORDER-08 | Second request → `409`; ship/deliver during pending → `409`; rejected request cannot be reopened. |
| FR-ORDER-15 | Reservation failure response (Q-66/Q-71e): when the atomic reservation `findOneAndUpdate` returns `null`, re-read the listing and return `ERR_OWN_LISTING` (buyer is the seller, Q-45), `ERR_LISTING_RESERVED` (held by another buyer), or `ERR_LISTING_UNAVAILABLE` (not approved/banned/deleted/sold). | System | BR-EXT-01 | Client receives a machine-readable 409 code distinguishing own/reserved/unavailable. |

## Payments

| ID | Requirement | Owner role | Enforces | Acceptance criteria |
|---|---|---|---|---|
| FR-PAY-01 | Start Stripe Checkout from checkout; block cancelled/invalid orders. | System | BR-ORDER-01, BR-ORDER-04, BR-PAY-04, BR-PAY-11, BR-PAY-14 | `method=stripe`; amount computed from DB. Checkout creates Stripe session with `client_reference_id=orderId`, then ONE DB write inserts payment row (`transactionId=session.id`, status `pending`) and sets `orders.sessionId`; if DB write fails expire session, release reservation, cancel order (Q-72). Card-only; `cancel_url` goes to frontend payment-cancel page (state unchanged) (Q-75). |
| FR-PAY-02 | Backend callback `GET /api/payments/callback?session_id=...` verifies with Stripe API, updates payment/order, redirects to frontend success page; locate order via `payments.transactionId` (= session id) then `payments.orderId` (Q-68); amount/currency match; confirmation is ONE conditional MongoDB transaction (Q-69). If a paid session has no payments row (orphan, Q-72), refund via payment intent (idempotent) and log for admin. Callback redirect carries `status=confirmed\|refunded\|pending` (never raw gateway data) (Q-75). | System | BR-PAY-01, BR-PAY-02, BR-PAY-03, BR-PAY-11, BR-PAY-12, BR-PAY-13, BR-PAY-15, BR-ORDER-10, BR-ORDER-11, BR-ORDER-02, BR-PAY-08, BR-SEC-03 | Server-side verification only; replay/no-op; old-session completed processed via payments lookup. |
| FR-PAY-03 | Webhook safety net with the same idempotent handler as callback; `checkout.session.expired` marks only that attempt `pending -> failed` and cancels order/reservation only if `orders.sessionId == session.id` (Q-68); `checkout.session.completed` for old session processed via payments lookup; `charge.refunded` completes DB state idempotently. | System | BR-PAY-02, BR-PAY-03, BR-PAY-11, BR-PAY-13, BR-PAY-15, BR-SEC-03 | Signature verified; duplicate delivery no-op; retry-caused expired events never touch current order/reservation. |
| FR-PAY-04 | Persist payment record with unique `transactionId` and `method=stripe`. | System | BR-PAY-01, BR-PAY-04, BR-PAY-12, BR-PAY-08 | Duplicate `transactionId` → `409`; `createdAt` recorded; on auto-refund failure the row stays `paid` with `refundError`. |
| FR-PAY-05 | Amount read from DB; major-unit storage, minor-unit conversion at gateway boundary. | System | BR-ORDER-01, BR-PAY-05 | Single currency constant; BDT, verified in Stripe test mode (Q-32). |
| FR-PAY-06 | Payment history visible in user, seller, and admin dashboards. | Buyer / Seller / Admin | BR-DATA-02 | Each dashboard lists transactions with id, amount, method, status, date. |
| FR-PAY-07 | Gateway refund on approved refund request; release listing. Before every refund retry list existing Stripe refunds for the payment intent; if a successful refund exists, only complete DB state; otherwise create refund with idempotency key `refund-<paymentId>-<attemptN>` and increment `refundAttempts` (Q-73). On failure `refundRequest.status` stays `approved` with `refundError` and can be retried (same request executes refund). | Admin / System | BR-PAY-06, BR-PAY-13, BR-ORDER-07 | Refund state changes only after Stripe success; retry safe against replayed Stripe idempotency failure. |
| FR-PAY-08 | Webhook signature verification (Q-42): check `stripe-signature` against the raw request body; mount with raw body parsing before the JSON parser. | System | BR-PAY-07 | Invalid signature → `400`; valid signature processed exactly once; JSON parser does not consume the raw body first. |
| FR-PAY-09 | One payment record per attempt (Q-43); `failed` terminal; `orders.paymentStatus` mirrors latest terminal outcome; partial unique index allows at most one paid payment per order; confirmation runs in one MongoDB transaction (Q-60); one pending order per listing enforced by partial unique index on `orders.listingId` where `status='pending'` (Q-63). | System | BR-PAY-08, BR-ORDER-12, BR-PAY-11, BR-PAY-12 | Retry creates a new row; duplicate `paid` attempt rejected by index; `paymentStatus` follows latest terminal outcome including `failed → paid`. |
| FR-PAY-10 | Refund success gate (Q-42): order/payment become `refunded` only after Stripe confirms the refund; failure leaves state unchanged and shows an admin error. | System / Admin | BR-PAY-06, BR-PAY-09, BR-PAY-13 | Failed refund call → no state change plus admin-visible error; success → both statuses `refunded`; listing outcome follows FR-ORDER-13. |
| FR-PAY-11 | Stripe session expiry on cancellation (Q-50): buyer cancel, lazy stale, admin removal, seller/buyer ban call `stripe.checkout.sessions.expire(sessionId)` and release reservation. | System | BR-ORDER-07, BR-ORDER-13, BR-ORDER-14, BR-EXT-01 | Before cancelling call `sessions.expire`; if Stripe reports session already complete run confirmation handler instead; lazy cancel retrieves session status first; when a stale order is cancelled, its `pending` payment row becomes `failed` (Q-71c). |
| FR-PAY-12 | Purchasability re-check at callback/webhook (Q-50/Q-69): order `pending`, listing `approved`, seller not banned, buyer not banned, `reservedBy == buyerId`; amount/currency match (`session.amount_total` vs minor-unit `order.amount`, `session.currency` vs `order.currency`). Performed as conditional transaction (Q-69); on abort/failure record `paid`, auto-refund (idempotency `refund-<paymentId>-<attemptN>`), order `cancelled`, `paymentStatus=refunded`. | System | BR-ORDER-07, BR-PAY-09, BR-ORDER-10, BR-ORDER-11, BR-PAY-15 | Failed re-check produces a paid record plus automatic refund; no order reaches `confirmed` for an unavailable listing. |
| FR-PAY-13 | `orders.paymentStatus` changes only on terminal outcomes (Q-55); new `pending` attempts do not change it. | System | BR-PAY-10 | Creating a new pending payment record leaves order `paymentStatus` unchanged; `paid`/`failed`/`refunded` update it. |
| FR-PAY-14 | Retry (Q-56/Q-72): create NEW session first, then ONE DB write insert new payment row (`transactionId=new session.id`) and set `orders.sessionId` (the reservation keeps its deadline, Q-109); ONLY THEN expire old session. If `expire(oldSession)` reports already complete, run confirmation handler for old session and expire the new session. When the time is up, the order is cancelled => 409. | System | BR-ORDER-09, BR-ORDER-14, BR-EXT-01 | No duplicate active session/order; old expired events cannot cancel new reservation. |

## Reviews

| ID | Requirement | Owner role | Enforces | Acceptance criteria |
|---|---|---|---|---|
| FR-REVIEW-01 | Buyer leaves rating (1–5) and comment for a delivered order. | Buyer | BR-REVIEW-01, BR-REVIEW-02 | Endpoint checks `order.buyerId`, `status=delivered`; otherwise `403`/`409`. |
| FR-REVIEW-02 | One review per order (`orderId` unique). | System | BR-REVIEW-01 | Second submission → `409`. |
| FR-REVIEW-03 | My Reviews page lists the buyer's reviews. | Buyer | — | Only reviews where `reviewerId` = caller. |
| FR-REVIEW-04 | Admin removes abusive/fraudulent reviews. | Admin | BR-REVIEW-01 | Soft delete; the order cannot be reviewed again (Q-111). Removal keeps aggregate counts consistent with recomputed trust score. |
| FR-REVIEW-05 | Compute seller trust score: average rating (1 decimal) + review count via aggregation. | System | BR-REVIEW-03 | No `trustScore` field stored; shown on listing detail and seller profile. |
| FR-REVIEW-06 | Testimonials on home derived from reviews with `rating >= 4`; hidden when none. | System | BR-REVIEW-04 | Dynamic section; empty state hides section rather than showing placeholder text. |

## Notifications

| ID | Requirement | Owner role | Enforces | Acceptance criteria |
|---|---|---|---|---|
| FR-NOTIF-01 | Toast notifications for successful and failed operations. | All | BR-NOTIF-01 | Every mutation shows success or failure toast. |
| FR-NOTIF-02 | Persist notification when seller's listing is approved or rejected. | System | BR-NOTIF-01 | Recipient = listing owner; created on each moderation decision. |
| FR-NOTIF-03 | Persist notification when seller application is approved or rejected. | System | BR-NOTIF-01 | Recipient = applicant; rejection message visible in status page. |
| FR-NOTIF-04 | Notify seller when an order is placed. | System | BR-NOTIF-01 | Triggered on `pending → confirmed` (verified payment, FR-NOTIF-08); recipient = listing seller. |
| FR-NOTIF-05 | Notify buyer when payment succeeds. | System | BR-NOTIF-01 | Triggered on verified `paid` transition only. |
| FR-NOTIF-06 | Show order status updates in the dashboard. | Buyer / Seller | BR-NOTIF-01 | Timeline reflects each status change; unread badge clears on view. |
| FR-NOTIF-07 | Bell icon + dropdown with unread count in navbar and dashboard header. | All | BR-NOTIF-02 | Count from `notifications`; zero state shows empty dropdown. |
| FR-NOTIF-08 | Trigger timing (Q-58): seller `order_placed` fires on `pending → confirmed`, refund decisions use `order_status`. | System | BR-NOTIF-03 | No seller order notification at creation; notification present after verified payment; refund decision creates `order_status` record. |

## Admin

| ID | Requirement | Owner role | Enforces | Acceptance criteria |
|---|---|---|---|---|
| FR-ADMIN-01 | Responsive admin dashboard shell: sidebar, header, profile, full-width content, charts. | Admin | — | Consistent theme with other dashboards; tables usable on small screens. |
| FR-ADMIN-02 | Manage Users: view `role=user` accounts, search name/email, view orders, ban/unban, promote to seller. | Admin | BR-ADMIN-01, BR-ADMIN-03, BR-SEC-05 | Search server-side; ban hides listings; promotion follows FR-SELLER-05. |
| FR-ADMIN-03 | Manage Sellers: filter by `sellerStatus`, review applications, approve/reject, suspend/ban, view listings and sales. | Admin | BR-ADMIN-01, BR-ADMIN-02, BR-AUTH-06, BR-EXT-01, BR-SEC-05 | One queue; banned sellers' listings hidden; in-flight orders visible. |
| FR-ADMIN-04 | Manage Listings: search, filter, sort, approve/reject, feature/unfeature, remove. | Admin | BR-LIST-01, BR-ADMIN-02 | Uses Challenge 2 backend query contract. |
| FR-ADMIN-05 | Manage Categories CRUD. | Admin | BR-LIST-06 | Delete with attached listing → `409` and a meaningful message. |
| FR-ADMIN-06 | Manage Orders: search by id/user, filter by status/payment status/date/open refund request (Q-113), view details, handle refund requests. | Admin | BR-PAY-06 | Refund decision enforces Q-08 guard. |
| FR-ADMIN-07 | Manage Transactions: transaction id, order id, buyer, seller, amount, method, status; revenue monitoring. | Admin | BR-DATA-02 | Reads from `payments` with lookup to orders/users. |
| FR-ADMIN-08 | Manage Reviews: view all, remove abusive/fraudulent. | Admin | — | Removal confirmation dialog required. |
| FR-ADMIN-09 | Platform-wide analytics and monthly listing/order trends via aggregation. | Admin | — | All statistics computed backend; no frontend aggregation. |
| FR-ADMIN-10 | Admin account protection (Q-48): no self-ban, no admin-on-admin ban, no demotion of admin accounts. | Admin | BR-ADMIN-03 | Ban/demote an `role=admin` target → `403`; UI hides those actions for admin rows. |
| FR-ADMIN-11 | Removal/ban cleanup (Q-51): admin listing removal or seller ban cancels pending orders, expires sessions, releases reservations; confirmed/shipped orders continue. | Admin | BR-LIST-09, BR-ORDER-07 | Removing a reserved listing clears holds; seller's confirmed orders remain visible and fulfillable. |
| FR-ADMIN-12 | Refund "needs attention" list and retry (Q-61/Q-71f/Q-73): list payments with `refundError != null` (status `paid`, or `pending` for duplicate-payment case) plus orders with `refundRequest.status='approved'` and `refundRequest.refundError != null`; retry action. Retry lists existing Stripe refunds for payment intent; if successful refund exists complete DB state only, else create refund with idempotency key `refund-<paymentId>-<attemptN>` and increment `refundAttempts`. | Admin | BR-PAY-13, BR-PAY-16 | Retry is idempotent and safe against Stripe replayed-failure keys. |
| FR-ADMIN-13 | Ban propagation (Q-66/Q-67/Q-70): ban/unban writes `users.isBanned` and `listings.sellerIsBanned` in one DB transaction; after commit cancel the seller's pending orders AND the banned user's own pending buyer orders, expire their sessions, release reservations, and revoke the user's BetterAuth sessions. | Admin / System | BR-EXT-01, BR-SEC-05, BR-AUTH-06 | Ban takes effect on next request; sessions revoked; pending orders (seller-owned and buyer-owned) cancelled post-commit with idempotent Stripe cleanup. |

## AI

| ID | Requirement | Owner role | Enforces | Acceptance criteria |
|---|---|---|---|---|
| FR-AI-01 | Conversational Bechedaw Assistant chat interface, open to guests and logged-in users (Q-85). | All | — | Message input, chat history, loading indicator per brief; works without login; guests have a stricter rate limit. |
| FR-AI-02 | Recommend suitable listings from actual platform data. | All | — | Every returned listing id resolves to a real approved listing. |
| FR-AI-03 | Suggest categories and explain conditions, pricing, buying/selling processes, and FAQs. | All | — | Answers constrained to safe platform data. |
| FR-AI-04 | Never invent listings, prices, or availability. | System | — | No fabricated ids/prices; out-of-scope answer says data is unavailable. |
| FR-AI-05 | All Gemini calls routed through backend; key in server env only. | System | — | No client-side API key; no direct provider call from browser. |
| FR-AI-06 | Loading indicators and graceful API error handling. | System | — | Provider failure → friendly message, retry action, no blank screen. |
| FR-AI-07 | Assistant receives only data safe to expose. | System | — | Never receives password hash, documents, payment responses, or banned-user private data. |

## Analytics

| ID | Requirement | Owner role | Enforces | Acceptance criteria |
|---|---|---|---|---|
| FR-ANALYTICS-01 | Seller totals: listings (active/pending/sold), orders received, sales revenue, pending shipments, recent orders. | Seller | BR-LIST-01, BR-ORDER-15 | Computed with `$match`/`$group`; "active" follows Q-04 alias; order counters/counts exclude `pending` (unpaid); revenue and order counters count only paid, non-refunded payments. |
| FR-ANALYTICS-02 | Monthly revenue trends. | Seller / Admin | BR-ORDER-15 | 12-month window (Q-23); backend aggregation; revenue counts only paid, non-refunded payments. |
| FR-ANALYTICS-03 | Listing status distribution (active, pending, sold). | Admin / Seller | BR-LIST-01 | Uses enum alias definition from state-machines.md. |
| FR-ANALYTICS-04 | Most popular categories by listing count. | Admin | — | `$group` by `categoryId` + `$lookup`; sorted descending. |
| FR-ANALYTICS-05 | Monthly order trends. | Admin | — | 12-month window; `$group` by month. |
| FR-ANALYTICS-06 | Platform-wide statistics: total users, sellers (pending + approved), listings, orders, revenue. | Admin | — | Single aggregation response; dashboard renders values only. |
| FR-ANALYTICS-07 | Pending application counts and approval trends. | Admin | — | `$group` on `sellerApplications.status`; trend by month. |
| FR-ANALYTICS-08 | User dashboard overview: total orders, amount spent, wishlist count, recent orders/reviews. | Buyer | — | Recent = latest 5 (Q-23); computed backend. |
| FR-ANALYTICS-09 | All dashboard statistics generated on the backend with aggregation pipelines. | System | — | No `$group`-equivalent aggregation in client code. |

## Shared layout and public pages

| ID | Requirement | Owner role | Enforces | Acceptance criteria |
|---|---|---|---|---|
| FR-PAGE-01 | Navbar: logo and name, Home, Browse Listings, Categories, About Us, Contact, search bar; Login and Register for guests; after login a profile image with a dropdown: Dashboard (role-specific), My Listings (sellers only), My Orders, Profile Settings, Logout. | All | — | Search opens `/listings` with the query; dropdown items match the role; hamburger menu on mobile. |
| FR-PAGE-02 | Footer: logo, short description, quick links, About Us, Contact, Terms, contact information, social links with the new X logo, copyright, newsletter section (UI only). | All | — | Every internal link resolves; the newsletter form sends nothing. |
| FR-PAGE-03 | Home page sections besides listings and testimonials: Hero with "Start Selling" and "Explore Listings", How It Works (four steps), Popular Categories, Why Choose Bechedaw.com, start-selling CTA. | All | — | Content matches [`../product/home-page-spec.md`](../product/home-page-spec.md); categories load from the backend. |
| FR-PAGE-04 | About Us, Contact (UI only, Q-33) and Terms pages. | All | — | Reachable from navbar or footer; survive a hard refresh. |
| FR-PAGE-05 | Custom 404 and Unauthorized pages. | All | — | Each explains the problem and has a button to the homepage. |
| FR-PAGE-06 | User and seller dashboard shells: responsive sidebar, header, profile section, full-width content area. | User / Seller | — | Same theme as the admin shell (FR-ADMIN-01); navigation shows only the pages of that role. |

## Related docs

- [domain/state-machines.md](../domain/state-machines.md)
- [domain/roles-and-permissions.md](../domain/roles-and-permissions.md)
- [domain/business-rules.md](../domain/business-rules.md)
- [requirements/traceability-matrix.md](traceability-matrix.md)
