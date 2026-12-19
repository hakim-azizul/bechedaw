Purpose: Define every enum, state, and allowed transition in one place, including who may trigger each transition and the guard that permits it.

# State machines & enum registry

> **Single source of truth:** no other file restates these enum values. Other docs link here by ID.
> Field ownership lives in [`../database/collections/`](../database/collections/). Decisions: [`../planning/open-questions-and-assumptions.md`](../planning/open-questions-and-assumptions.md).

## Enum registry

| Enum | Path | Values | Notes |
|---|---|---|---|
| Role | `users.role` | `admin` \| `user` \| `seller` | Brief §Data Design; server-derived (Q-30); DB value authoritative (Q-40). |
| Seller status | `users.sellerStatus` | `pending` \| `approved` \| `rejected` | Only when `role=seller` (Q-05). |
| Listing status | `listings.status` | `pending` \| `approved` \| `rejected` \| `sold` \| `active` | `approved` is public-visible; `active` is a reporting alias, never stored (Q-04). |
| Condition | `listings.condition` | `new` \| `like-new` \| `used` \| `refurbished` | Brief §Data Design. |
| Order status | `orders.status` | `pending` \| `confirmed` \| `shipped` \| `delivered` \| `cancelled` \| `refunded` | No `paid` value: "Paid status" means `orders.paymentStatus=paid` (Q-15). |
| Order payment status | `orders.paymentStatus` | `unpaid` \| `paid` \| `failed` \| `refunded` | Changes only on **terminal** payment outcomes (Q-55); never on a new `pending` attempt. |
| Payment status | `payments.status` | `pending` \| `paid` \| `failed` \| `refunded` | One record per attempt; `failed` terminal (Q-43). `refunded` includes `refundReason` (e.g., `duplicate_payment`) and `stripeRefundId`; `paid` may carry `refundError` when auto-refund failed (Q-60, Q-61). |
| Payment method | `payments.method` | `stripe` | Q-13/Q-21. |
| Seller application status | `sellerApplications.status` | `pending` \| `approved` \| `rejected` | One queue for both entry paths (Q-05). |
| Refund request status | `orders.refundRequest.status` | `pending` \| `approved` \| `rejected` | Q-08 subdocument; Q-35; `rejected` is final (Q-53). |
| Delivered by | `orders.deliveredBy` | `buyer` \| `seller` | Q-16; gates post-delivery refunds (Q-41). |
| Timeline actor role | `orders.timeline[].byRole` | `buyer` \| `seller` \| `admin` \| `system` | Q-58/B field addition; paired with `byUserId` (null for system). |
| Account access | derived from `users.isBanned` | `active` \| `banned` | Derived, not stored (Q-18); admins cannot become `banned` (Q-48). |
| Registration intent | client signal, not stored | `buy` \| `sell` | Q-30. |
| Notification type | `notifications.type` | `listing_approved` \| `listing_rejected` \| `application_approved` \| `application_rejected` \| `order_placed` \| `payment_success` \| `order_status` | Q-34; `order_placed` fires on `pending → confirmed`; refund decisions use `order_status` (Q-58). |

> ASSUMPTION: `orders.refundRequest.status` reuses application status values (Q-35); `timeline[].byRole` is added to record the acting role (Q-58/B).
> Extension fields owned in Phase 2 collection docs: `reservedBy`, `reservedUntil`, `deletedAt`, `rejectionReason`, `sellerIsBanned`, snapshot fields, `timeline[]`, `deliveredBy`, `deliveredAt`, `refundRequest`, `banReason`, `bannedAt`, `expiresAt`, `buyerContact`, `currency`, `decidedBy`, `adminNote`, `byRole`, `byUserId`.

## Listing

```mermaid
stateDiagram-v2
    [*] --> pending: Seller creates listing (FR-LIST-02)
    pending --> approved: Admin approves (FR-LIST-08)
    pending --> rejected: Admin rejects (FR-LIST-08)
    rejected --> pending: Seller edits and resubmits (FR-LIST-12)
    approved --> sold: System after verified payment (FR-PAY-02)
    approved --> rejected: Admin removes with reservation cleanup (FR-LIST-08, FR-ADMIN-11)
    sold --> approved: Refund from confirmed order only (FR-PAY-10)
    sold --> [*]
```

| From | To | Trigger | Actor | Guard | FR | BR |
|---|---|---|---|---|---|---|
| — | `pending` | Submit listing form | Approved seller | `role=seller`, `sellerStatus=approved`, `isBanned=false`, `deletedAt=null` | FR-LIST-02 | BR-LIST-01, BR-LIST-02 |
| `pending` | `approved` | Approve listing | Admin | Listing not flagged inappropriate | FR-LIST-08 | BR-LIST-01 |
| `pending` | `rejected` | Reject listing | Admin | `rejectionReason` recorded | FR-LIST-08 | BR-LIST-01 |
| `rejected` | `pending` | Edit listing and resubmit | Seller (listing owner) | Seller approved/unbanned; `rejectionReason` cleared | FR-LIST-12 | BR-LIST-08 |
| `approved` | `sold` | Payment verified and reservation held | System | `payment.status=paid`, `reservedBy=buyer`, purchasability re-check passed | FR-PAY-02, FR-PAY-12 | BR-ORDER-03, BR-PAY-02, BR-ORDER-07 |
| `approved` | `rejected` | Admin removes inappropriate listing | Admin | Row retained with `rejectionReason` (Q-36); cancel pending orders, expire sessions, release reservation | FR-LIST-08, FR-LIST-11, FR-ADMIN-11 | BR-LIST-05, BR-LIST-07, BR-LIST-09 |
| `sold` | `approved` | Stripe refund succeeds | System | `refundRequest.status=approved`; order was still `confirmed` (not shipped/delivered) | FR-PAY-10, FR-ORDER-13 | BR-PAY-06, BR-PAY-09 |

> ASSUMPTION: "Remove inappropriate listings" is `approved → rejected` with cleanup (Q-36/Q-51). Refunds from `shipped`/`delivered` leave the listing `sold`; physical return is out of scope (Q-52).
> Reservation is a guard: `reservedBy`/`reservedUntil`, session expiry (`CHECKOUT_SESSION_TTL_MIN`, Q-62) + 5 min; `checkout.session.expired` releases early; otherwise lazy (Q-06/Q-39). Any cancellation calls `stripe.checkout.sessions.expire(sessionId)` (Q-50).

## Order

```mermaid
stateDiagram-v2
    [*] --> pending: Buyer checkout (FR-ORDER-01)
    pending --> confirmed: Payment verified (FR-PAY-02)
    pending --> cancelled: Buyer cancel / lazy stale / admin removal / seller or buyer ban (FR-ORDER-07, FR-ORDER-11, FR-ADMIN-11, FR-ADMIN-13)
    pending --> cancelled: Purchasability re-check failed after payment (FR-PAY-12)
    confirmed --> shipped: Seller ships (FR-ORDER-05)
    confirmed --> refunded: Refund succeeds, listing returns to approved (FR-ORDER-08, FR-PAY-10)
    shipped --> delivered: Buyer or Seller marks delivered (FR-ORDER-06)
    shipped --> refunded: Refund succeeds, listing stays sold (FR-ORDER-08, FR-PAY-10)
    delivered --> refunded: Seller-delivered within 3 days, listing stays sold (FR-ORDER-12)
    delivered --> [*]
    cancelled --> [*]
    refunded --> [*]
```

| From | To | Trigger | Actor | Guard | FR | BR |
|---|---|---|---|---|---|---|
| — | `pending` | Click Buy Now and confirm checkout | Buyer (User or Seller-as-buyer) | `buyerId != listing.sellerId`; listing `approved`; not reserved by another; seller `isBanned=false`; atomic reservation acquired | FR-ORDER-01, FR-ORDER-10 | BR-ORDER-01, BR-ORDER-03, BR-ORDER-06 |
| `pending` | `confirmed` | Callback/webhook verified | System | `payment.status=paid`; purchasability re-check passed; idempotent | FR-PAY-02, FR-PAY-12 | BR-PAY-02, BR-ORDER-07 |
| `pending` | `cancelled` | Buyer cancels | Buyer | No successful payment exists; expire session, release reservation | FR-ORDER-07, FR-PAY-11 | BR-ORDER-04, BR-ORDER-07 |
| `pending` | `cancelled` | Third cancelled payment for this listing within 30 minutes | System | No paid payment; expire session, release reservation | FR-ORDER-02, FR-ORDER-11 | BR-ORDER-16, BR-ORDER-07 |
| `pending` | `cancelled` | Stale reservation observed on access | System (lazy) | `expiresAt < now`, no paid payment; expire session, release reservation | FR-ORDER-11, FR-PAY-11 | BR-ORDER-03, BR-ORDER-07 |
| `pending` | `cancelled` | Admin removes listing or bans seller/buyer | Admin | Affected listing/order in `pending` (seller-owned listings or buyer-owned pending orders); expire session, release reservation, mark payment row failed for current session (Q-70/Q-71) | FR-ADMIN-11, FR-ADMIN-13, FR-PAY-11 | BR-LIST-09, BR-ORDER-07, BR-EXT-01 |
| `pending` | `cancelled` | Purchasability re-check fails after payment | System | Order not `pending` OR listing not `approved` OR seller banned OR reservation not held by buyer → record `paid`, auto-refund, `paymentStatus=refunded` | FR-PAY-12 | BR-ORDER-07, BR-PAY-09 |
| `confirmed` | `shipped` | Mark shipped | Seller (listing owner) | Buyer paid; `refundRequest.status` not `pending` and not `approved`-unexecuted | FR-ORDER-05, FR-ORDER-14 | BR-ORDER-05, BR-ORDER-08 |
| `confirmed` | `refunded` | Admin approves and Stripe refund succeeds (same request) | Admin | `refundRequest.status=approved`; Stripe refund idempotency key `refund-<paymentId>-<attemptN>`; on failure `refundError`, `status` stays `approved`, retryable | FR-ORDER-08, FR-PAY-10, FR-ORDER-13 | BR-PAY-06, BR-PAY-09 |
| `shipped` | `delivered` | Mark delivered | Buyer or Seller | `status=shipped`; `refundRequest.status` not `pending` and not `approved`-unexecuted; set `deliveredBy`, `deliveredAt`, timeline entry | FR-ORDER-06, FR-ORDER-14 | BR-ORDER-05, BR-ORDER-08 |
| `shipped` | `refunded` | Admin approves and Stripe refund succeeds (same request) | Admin | `refundRequest.status=approved`; Stripe refund succeeded; listing stays `sold` | FR-ORDER-08, FR-PAY-10, FR-ORDER-13 | BR-PAY-06, BR-PAY-09 |
| `delivered` | `refunded` | Admin approves and Stripe refund succeeds (same request) | Admin | `deliveredBy=seller`; `requestedAt <= deliveredAt + 3 days`; Stripe refund succeeded; listing stays `sold` | FR-ORDER-12, FR-PAY-10, FR-ORDER-13 | BR-PAY-06, BR-PAY-09 |

## Payment

```mermaid
stateDiagram-v2
    [*] --> pending: New attempt or retry (FR-PAY-09, FR-PAY-14)
    pending --> paid: Callback/webhook verified (FR-PAY-02, FR-PAY-03)
    pending --> failed: Verification or gateway failure (FR-PAY-03)
    pending --> refunded: Duplicate payment refunded (FR-PAY-12)
    paid --> refunded: Refund or auto-refund succeeds (FR-PAY-10)
```

| From | To | Trigger | Actor | Guard | FR | BR |
|---|---|---|---|---|---|---|
| — | `pending` | Initiate Stripe Checkout (`expires_at` from `CHECKOUT_SESSION_TTL_MIN`) | System | Order exists, `status!=cancelled`; own-listing guard; amount from DB; no paid payment | FR-PAY-01, FR-PAY-09 | BR-ORDER-01, BR-ORDER-04, BR-PAY-08 |
| — | `pending` | Retry payment | System | Create new session, write DB, then expire the old session (Q-72); reservation still held by buyer and unexpired → extend `reservedUntil`/`expiresAt`; else re-acquire atomically; another holder → `409`; stale `pending` order cancellation runs BEFORE reservation attempt (Q-63) | FR-PAY-14 | BR-ORDER-09 |
| `pending` | `paid` | `GET /api/payments/callback` or `checkout.session.completed` verified | System | Locate order via `payments.transactionId` (= session id) then `payments.orderId` (Q-68); amount/currency match; ONE txn conditional confirm (Q-69): payment `{transactionId,status:'pending'}->paid`, listing sold+reservedBy==buyerId, order pending->confirmed+paymentStatus paid, notifications; no match/no-op or abort->purchasability failure path | FR-PAY-02, FR-PAY-03, FR-PAY-12 | BR-PAY-01, BR-PAY-02, BR-ORDER-07, BR-PAY-15 |
| `pending` | `paid` | Payment verified but purchasability re-check fails (incl. amount/currency mismatch) | System | Record payment `paid`, auto-refund (idempotency `refund-<paymentId>-<attemptN>`), order `cancelled`, `paymentStatus=refunded`; failure logged for admin | FR-PAY-12 | BR-ORDER-07, BR-PAY-09 |
| `pending` | `failed` | Verification fails / gateway failure / `checkout.session.expired` | System | No paid payment for order; attempt terminal; expired session sets this attempt `pending -> failed` | FR-PAY-03, FR-PAY-09, FR-PAY-11 | BR-PAY-03, BR-PAY-08, BR-PAY-11 |
| `pending` | `refunded` | Duplicate paid-index key error (second payment for already-paid order) | System | Tx aborted by unique paid index; after tx set `refundReason='duplicate_payment'`, run Stripe refund (idempotency `refund-<paymentId>-<attemptN>`), move row `pending -> refunded` only after refund succeeds; if refund fails row stays `pending` with `refundError` and appears in needs-attention (Q-69) | FR-PAY-12, FR-ADMIN-12 | BR-PAY-12, BR-PAY-13 |
| `paid` | `refunded` | Refund or auto-refund succeeds (including `refundError` from auto-refund failure) | System | `refundRequest.status=approved` OR purchasability re-check failure; auto-refund failure keeps payment `paid` with `refundError` (needs-attention, retryable) | FR-PAY-10, FR-PAY-12, FR-PAY-13 | BR-PAY-06, BR-ORDER-07, BR-PAY-10, BR-PAY-13 |

> One record per attempt; `failed` is terminal (Q-43). `orders.paymentStatus` changes only on terminal outcomes (Q-55). Confirmation is a conditional ONE MongoDB transaction (Q-69): payment pending->paid, listing sold (reservedBy==buyerId), order pending->confirmed+paymentStatus paid, notifications; abort => purchasability-failure path after tx. Duplicate paid-index key error aborts tx; after tx refund duplicate and move row `pending -> refunded` only after refund succeeds, else keep `pending` with `refundError` (needs-attention). `checkout.session.expired` marks only that attempt `pending -> failed`; cancels order/reservation only if `orders.sessionId == session.id` (Q-68). Order lookup is via `payments.transactionId` then `payments.orderId` (Q-68).

## Orders.paymentStatus

| From | To | Trigger | Actor | Guard | FR | BR |
|---|---|---|---|---|---|---|
| `unpaid` | `paid` | Verified callback/webhook | System | Terminal outcome `paid`; at most one paid attempt | FR-PAY-02, FR-PAY-13 | BR-PAY-08, BR-PAY-10 |
| `unpaid` | `failed` | Verification or gateway failure | System | Terminal outcome `failed` | FR-PAY-03, FR-PAY-13 | BR-PAY-08, BR-PAY-10 |
| `failed` | `paid` | A later attempt succeeds | System | New record `paid`; no earlier paid record | FR-PAY-02, FR-PAY-13 | BR-PAY-08, BR-PAY-10 |
| `paid` | `refunded` | Refund or auto-refund succeeds | System | `refundRequest.status=approved` OR purchasability failure OR duplicate-payment index error; on auto-refund failure the payment stays `paid` with `refundError` | FR-PAY-10, FR-PAY-12, FR-PAY-13 | BR-PAY-06, BR-ORDER-07, BR-PAY-10 |

> No transition occurs on a new `pending` attempt (Q-55).

## Refund request

```mermaid
stateDiagram-v2
    [*] --> pending: Buyer requests refund (FR-ORDER-08, FR-ORDER-12)
    pending --> approved: Admin approves (FR-ORDER-08)
    pending --> rejected: Admin rejects (FR-ORDER-08)
    approved --> [*]: Stripe refund succeeds (FR-PAY-10)
    rejected --> [*]
```

| From | To | Trigger | Actor | Guard | FR | BR |
|---|---|---|---|---|---|---|
| — | `pending` | Request refund | Buyer | Order paid; no existing refund request; not delivered, **or** `deliveredBy=seller` within 3 days | FR-ORDER-08, FR-ORDER-12 | BR-PAY-06, BR-ORDER-08 |
| `pending` | `approved` | Admin approves refund request | Admin | `decidedBy`, `decidedAt`, `adminNote` recorded; executes Stripe refund with idempotency key `refund-<paymentId>-<attemptN>` in same request | FR-ORDER-08 | BR-PAY-06 |
| `pending` | `rejected` | Reject request | Admin | Decision recorded; final, order/payment unchanged | FR-ORDER-08 | BR-PAY-06, BR-ORDER-08 |
| `approved` | `refunded` | Stripe refund succeeds (`charge.refunded` webhook safety net) | System | Idempotency key `refund-<paymentId>-<attemptN>`; order/payment `refunded`; listing → `approved` only if order was `confirmed` | FR-PAY-10, FR-ORDER-13 | BR-PAY-06, BR-PAY-09 |
| `approved` | `approved` | Stripe refund fails | System | `refundError` recorded; `status` stays `approved`; listed in admin "needs attention"; retryable via endpoint | FR-PAY-10 | BR-PAY-06, BR-PAY-09 |

> While `refundRequest.status` is `pending` OR `approved`-unexecuted, ship/deliver return `409` (Q-61). One request per order; `rejected` final. Auto-refund failure: order `cancelled`, payment stays `paid` with `refundError`, admin "needs attention" view, retryable (Q-61).

## Seller application

```mermaid
stateDiagram-v2
    [*] --> pending: Submit application (FR-SELLER-01, FR-SELLER-02, FR-AUTH-02)
    pending --> pending: Attach document (FR-SELLER-10)
    pending --> approved: Admin approves, document present (FR-SELLER-03)
    pending --> rejected: Admin rejects (FR-SELLER-03)
    approved --> [*]
    rejected --> [*]: Re-apply creates a NEW record (FR-SELLER-04)
```

| From | To | Trigger | Actor | Guard | FR | BR |
|---|---|---|---|---|---|---|
| — | `pending` | Submit Become a Seller form | User | No existing `pending` application for `userId`; document may be null | FR-SELLER-01, FR-SELLER-02 | BR-SELLER-01, BR-SELLER-04, BR-SELLER-07 |
| — | `pending` | Register with Sell intent | Visitor | No existing `pending` application; `businessName` captured; `nidOrDocument=null` | FR-AUTH-02 | BR-SELLER-01 |
| `pending` | `pending` | Attach document | User (applicant) | `nidOrDocument == null`; validated private upload | FR-SELLER-10 | BR-SELLER-08 |
| `pending` | `approved` | Approve application | Admin | Target `status=pending` AND `nidOrDocument != null`; atomic transaction | FR-SELLER-03, FR-SELLER-08, FR-SELLER-09 | BR-SELLER-01, BR-SELLER-06 |
| `pending` | `rejected` | Reject application | Admin | `rejectionReason` recorded; notification queued | FR-SELLER-03 | BR-SELLER-02, BR-NOTIF-01 |
| `rejected` | `pending` | Re-apply (new record) | User or Seller | No existing `pending` application | FR-SELLER-04 | BR-SELLER-05, BR-SELLER-07 |
| — | `approved` | Promote user to seller | Admin | User exists, `role!=admin`, not banned | FR-SELLER-05 | BR-SELLER-03 |

> Admin lists show "Incomplete" when `nidOrDocument` is missing (Q-44); partial unique index on `userId` where `status=pending` enforces Q-49.

## User role & seller status (role, sellerStatus) pairs

```mermaid
stateDiagram-v2
    [*] --> user_none: Register with Buy intent (FR-AUTH-01)
    user_none --> seller_pending: Register with Sell intent (FR-AUTH-02)
    user_none --> user_none: Submit Become a Seller application (FR-SELLER-01)
    user_none --> user_none: Attach document (FR-SELLER-10)
    user_none --> user_none: Reject upgrade application (FR-SELLER-03)
    user_none --> seller_approved: Approve upgrade application (FR-SELLER-03)
    user_none --> seller_approved: Admin promotes user (FR-SELLER-05)
    seller_pending --> seller_pending: Attach document (FR-SELLER-10)
    seller_pending --> seller_approved: Approve register-as-seller (FR-SELLER-03)
    seller_pending --> seller_approved: Admin promotes user (FR-SELLER-05)
    seller_pending --> seller_rejected: Reject register-as-seller (FR-SELLER-03)
    seller_rejected --> seller_pending: Re-apply (FR-SELLER-04)
    seller_rejected --> seller_approved: Admin promotes user (FR-SELLER-05)
```

States: `(user, none)`, `(seller, pending)`, `(seller, approved)`, `(seller, rejected)`. `none` means `sellerStatus` absent while `role=user`. For `(user, none)`, UI "rejected" is derived from the newest `sellerApplications` record (BR-SELLER-05), not stored on `users`.

> Submit/re-apply requires **no existing `pending` application** (Q-49). Submitting Become a Seller from `(seller, rejected)` is the re-apply transition (FR-SELLER-04).

| From | To | Trigger | Actor | Guard | FR | BR |
|---|---|---|---|---|---|---|
| — | `(user, none)` | Register with Buy intent | Visitor | Email unique, password valid | FR-AUTH-01 | BR-AUTH-01, BR-AUTH-02 |
| `(user, none)` | `(seller, pending)` | Register with Sell intent | Visitor | `role` server-derived; application created | FR-AUTH-02 | BR-AUTH-03, BR-SELLER-01 |
| `(user, none)` | `(user, none)` | Submit Become a Seller application | User | No pending application; role unchanged | FR-SELLER-01 | BR-SELLER-01, BR-SELLER-07 |
| `(user, none)` | `(user, none)` | Attach document to pending application | User | Application exists with `nidOrDocument=null` | FR-SELLER-10 | BR-SELLER-08 |
| `(user, none)` | `(user, none)` | Reject upgrade application | Admin | Role remains `user`; notification queued | FR-SELLER-03 | BR-SELLER-02 |
| `(user, none)` | `(seller, approved)` | Approve upgrade application | Admin | Target `status=pending` AND `nidOrDocument != null`; atomic transaction | FR-SELLER-03, FR-SELLER-09 | BR-SELLER-02, BR-SELLER-06 |
| `(user, none)` | `(seller, approved)` | Promote user to seller | Admin | Not banned, `role!=admin`; application closed/created atomically | FR-SELLER-05, FR-SELLER-09 | BR-SELLER-03, BR-SELLER-06 |
| `(seller, pending)` | `(seller, pending)` | Attach document | Seller | Pending application has `nidOrDocument=null` | FR-SELLER-10 | BR-SELLER-08 |
| `(seller, pending)` | `(seller, pending)` | Attempt another submission | Seller | Guard fails: pending application exists | FR-SELLER-01, FR-SELLER-04 | BR-SELLER-07 |
| `(seller, pending)` | `(seller, approved)` | Approve register-as-seller | Admin | Target `status=pending` AND `nidOrDocument != null`; atomic | FR-SELLER-03, FR-SELLER-09 | BR-SELLER-01, BR-SELLER-06 |
| `(seller, pending)` | `(seller, approved)` | Promote user to seller | Admin | Open application closed as `approved` or new record, atomically | FR-SELLER-05, FR-SELLER-09 | BR-SELLER-03, BR-SELLER-06 |
| `(seller, pending)` | `(seller, rejected)` | Reject register-as-seller | Admin | Role remains `seller`; `sellerStatus=rejected` | FR-SELLER-03 | BR-SELLER-02 |
| `(seller, rejected)` | `(seller, pending)` | Re-apply | Seller | No pending application; new record | FR-SELLER-04 | BR-SELLER-05, BR-SELLER-07 |
| `(seller, rejected)` | `(seller, approved)` | Promote user to seller | Admin | Application closed/created atomically | FR-SELLER-05, FR-SELLER-09 | BR-SELLER-03, BR-SELLER-06 |

> No `approved → pending` transition exists (Q-41/Q-44 review).

## Account access (ban)

```mermaid
stateDiagram-v2
    active --> banned: Admin bans user or suspends seller (FR-ADMIN-02, FR-ADMIN-03)
    banned --> active: Admin unbans (FR-ADMIN-02)
```

| From | To | Trigger | Actor | Guard | FR | BR |
|---|---|---|---|---|---|---|
| `active` | `banned` | Ban user / suspend seller | Admin | `role!=admin`; `isBanned=true`; sync `sellerIsBanned`; cancel pending orders, expire sessions, release reserved listings | FR-ADMIN-02, FR-ADMIN-03, FR-ADMIN-10, FR-ADMIN-11 | BR-ADMIN-01, BR-ADMIN-03, BR-LIST-09 |
| `banned` | `active` | Unban | Admin | `role!=admin`; `isBanned=false`; sync `sellerIsBanned` | FR-ADMIN-02, FR-ADMIN-10 | BR-ADMIN-01, BR-ADMIN-03 |

## Related docs

- [business-rules.md](business-rules.md)
- [roles-and-permissions.md](roles-and-permissions.md)
- [glossary.md](glossary.md)
- [functional requirements](../requirements/functional-requirements.md)
- [open questions & assumptions](../planning/open-questions-and-assumptions.md)
