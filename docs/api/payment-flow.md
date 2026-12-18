Purpose: Specify the checkout, verification, retry, cancellation, and refund payment flows with exact filters and idempotency rules.

# Payment flow

> Single source of truth: enums/transitions in [../domain/state-machines.md](../domain/state-machines.md), fields in [../database/collections/](../database/collections/), BRs in [../domain/business-rules.md](../domain/business-rules.md). Constants: `CHECKOUT_SESSION_TTL_MIN = 31` (BR-PAY-14); currency exponent from config (Q-32 OPEN).

```mermaid
sequenceDiagram
    participant B as Buyer UI
    participant O as Express /orders
    participant D as MongoDB
    participant S as Stripe
    participant P as Express /payments

    B->>O: POST /api/orders/checkout (listingId, shippingAddress, buyerContact)
    O->>D: cancel stale pending order first (if any) + expire old session
    O->>D: findOneAndUpdate conditional reserve (listingId, buyerId)
    D-->>O: reservedBy=buyer or null
    O->>D: insert order (pending, unpaid, snapshot) + pending payment row
    O->>S: checkout.sessions.create (expires_at = now + CHECKOUT_SESSION_TTL_MIN min)
    S-->>O: session id + url
    O->>D: set orders.sessionId (current live session) + payment transactionId
    O-->>B: 201 { checkoutUrl, orderId }
    B->>S: Hosted Checkout
    S-->>P: GET /api/payments/callback?session_id=...
    P->>S: retrieve session (server-side verify, payment_status=paid)
    P->>D: locate payment by transactionId, then order by payment.orderId
    P->>D: conditional confirmation tx (payment/listing/order)
    alt all guards pass
        P->>D: payment paid, listing sold, order confirmed/paymentStatus=paid
    else guard fails
        P->>S: refund (idempotency refund-<paymentId>)
        P->>D: record paid+auto-refund, order cancelled/paymentStatus=refunded
    end
    P-->>B: redirect to frontend success page
    S-->>P: POST /api/payments/webhook (raw body, same idempotent handler)
```

## 1. Checkout - `POST /api/orders/checkout`

| Step | Detail |
|---|---|
| Auth | `requireNotBanned`, buyer (User or Seller acting as buyer) (FR-ORDER-01) |
| Guards | `buyerId != listing.sellerId` (Q-45); listing `approved`, `sellerIsBanned=false`, `deletedAt=null`; buyer not banned; seller not banned (BR-AUTH-06, BR-ORDER-11) |
| One pending order | Partial unique index on orders `{listingId}` where `status='pending'` (Q-63). Buyer re-click for same listing reuses existing pending order (return current/retry flow; do not create duplicate). |
| Stale-first | If an existing pending order is stale (`expiresAt < now`), cancel it BEFORE reservation attempt: retrieve session status, call `sessions.expire` only when not complete, release reservation, mark that attempt's pending payment row `failed`, timeline entry (Q-65/Q-71c). |
| Reservation filter (atomic) | `{ _id: listingId, status:'approved', sellerIsBanned:false, deletedAt:null, sellerId:{ $ne: buyerId }, $or:[ { reservedBy:null }, { reservedUntil:{ $lt: now } }, { reservedBy: buyerId, reservedUntil:{ $gte: now } } ] }` |
| Atomic update | `$set: { reservedBy: buyerId, reservedUntil: new Date(sessionExpiry + 5*60*1000) }` (sessionExpiry = `now + CHECKOUT_SESSION_TTL_MIN minutes`). `null` result => re-read listing and return `ERR_OWN_LISTING` / `ERR_LISTING_RESERVED` / `ERR_LISTING_UNAVAILABLE` (Q-45/Q-71e, FR-ORDER-15). |
| Order insert | `status=pending`, `paymentStatus=unpaid`, `amount = snapshot.price = listing.price` (BR-ORDER-01), snapshot fields, `expiresAt = sessionExpiry + 5min`, `currency` (Q-32 OPEN), `buyerContact`, `timeline[0]` with `byRole=buyer`. |
| Payment row | Create `payments` row `pending` with `orderId`, `amount`, `method='stripe'`, `status='pending'`, `transactionId = session.id` (set after session create) / stored on create path per implementation; `paymentIntentId` in `gatewayResponse` (BR-PAY-11, FR-PAY-02). |
| Stripe | `checkout.sessions.create({ expires_at: now + CHECKOUT_SESSION_TTL_MIN*60, payment_method_types:['card'] })`; store `orders.sessionId = session.id` (CURRENT live session only, Q-68) and `payments.transactionId = session.id`. |
| Compensation | If order insert or Stripe session creation fails after reservation: release reservation and cancel/fail order+pending payment row in catch path (no external call inside DB tx) (BR-PAY-14, BR-EXT-01). |
| Response | `201 { orderId, checkoutUrl, expiresAt }`; non-purchasable => `409 ERR_ORDER_NOT_PURCHASABLE` or specific reservation code. No `order_placed` notification at creation (Q-58). |

## 2. Callback - `GET /api/payments/callback?session_id=...` (API-PAYMENT-02)

1. Retrieve session with Stripe API (server key). Require `payment_status === 'paid'` (BR-PAY-14). Read `session.amount_total` and `session.currency`.
2. Locate attempt by `payments.transactionId == session.id`; then load order by `payments.orderId` (Q-68). Never locate by `orders.sessionId` for callback/webhook, never trust query metadata.
3. Amount/currency verification (Q-59/Q-71b): `session.amount_total === Math.round(order.amount * 10 ** exponent)` and `session.currency` matches `order.currency` (config exponent, Q-32 OPEN). Mismatch => purchasability failure path (logged for admin).
4. Confirmation is ONE conditional MongoDB transaction (Q-69, BR-PAY-15):
   - (1) `payments.updateOne({ transactionId: session.id, status:'pending' }, { $set: { status:'paid', ... } })` — no match means already handled/no-op.
   - (2) `listings.updateOne({ _id: order.listingId, status:'approved', reservedBy: order.buyerId, sellerIsBanned:false, deletedAt:null }, { $set: { status:'sold' }, $unset: { reservedBy:'', reservedUntil:'' } })` — `matchedCount==0` => abort.
   - (3) `orders.updateOne({ _id: order._id, status:'pending' }, { $set: { status:'confirmed', paymentStatus:'paid', confirmedAt: now, 'payment.paidAt': now }, $push: { timeline: ... } })` — `matchedCount==0` => abort.
   - (4) create notifications (`order_placed` to seller, `payment_success` to buyer) in tx (BR-DATA-04 allows). 
5. Abort / purchasability failure (after tx): record payment `paid` (if needed), run Stripe refund with idempotency key `refund-<paymentId>`, set order `cancelled` + `paymentStatus=refunded`, release reservation; if auto-refund fails keep payment `paid` with `refundError` (needs-attention, Q-61/BR-PAY-16).
6. Duplicate paid-index key error aborts tx (Q-69): after tx set `refundReason='duplicate_payment'` on that attempt row, run Stripe refund (idempotency `refund-<paymentId>`), move row `pending -> refunded` only after refund succeeds; if refund fails row stays `pending` with `refundError` and appears in needs-attention.
7. Redirect to `PAYMENT_SUCCESS_URL` with status flag; never expose raw gateway data.

## 3. Webhook - `POST /api/payments/webhook` (API-PAYMENT-03)

- Mount with raw body parser before JSON parser; verify `stripe-signature` against raw body (BR-PAY-07). Invalid signature => `400`.
- Idempotent by `transactionId` / event handling; duplicate deliveries are no-ops.
- `checkout.session.completed`: same handler as callback (lookup via `payments.transactionId` -> `payments.orderId`) (Q-68).
- `checkout.session.expired`: locate attempt by `payments.transactionId == session.id`; mark only that attempt `pending -> failed`. Cancel order + release reservation ONLY if `orders.sessionId == session.id` (current live session). Expired events caused by our own retry `expire()` must never touch order/reservation (Q-68).
- `charge.refunded`: idempotent safety net to complete DB refund state (FR-PAY-03, BR-PAY-13).
- Unknown event types => `200` no state change.

## 4. Retry - `POST /api/payments/retry` (API-PAYMENT-01)

- Auth: buyer owner; existing `failed` attempt and no paid record.
- Expire old live session first (Q-63). If `expire(oldSession)` reports session already complete, run confirmation handler instead of creating a new session (Q-71d).
- If reservation still held by this buyer and unexpired: create new session, extend `reservedUntil`/`expiresAt` to new session expiry + 5 min; update `orders.sessionId` to new session; create new pending payment row for new session.
- Else re-acquire atomically with checkout filter (stale cancel before reservation attempt). Competing holder => `409 ERR_LISTING_RESERVED` / `ERR_LISTING_UNAVAILABLE` / `ERR_OWN_LISTING` as applicable.
- Old attempt remains terminal `failed`; `orders.paymentStatus` unchanged by retry (Q-55).

## 5. Cancel - `POST /api/orders/:id/cancel` (API-ORDER-04)

- Buyer owner; no paid payment.
- Retrieve session status first; if already complete, run confirmation handler instead of cancelling (Q-65).
- Call `stripe.checkout.sessions.expire(sessionId)` (after DB decision/commit per BR-EXT-01), clear `reservedBy`/`reservedUntil`, set order cancelled, mark pending payment row `failed` for stale/cancel path (Q-71c), append timeline entry (Q-50).
- Admin listing removal (API-LISTING-11) and seller/buyer ban (API-USER-05/06 via FR-ADMIN-13) run the same idempotent cleanup for affected pending orders (Q-51/Q-70). Confirmed/shipped orders continue.

## 6. Refund request / decision / execution

| Step | Endpoint | Guard |
|---|---|---|
| Buyer requests | API-ORDER-07 | Paid order; no existing `refundRequest`; before `delivered` or `deliveredBy=seller` within 3 days; `status=pending` |
| Admin decides | API-ORDER-11 | `pending -> approved|rejected` with `decidedBy`, `decidedAt`, `adminNote`; notification type `order_status` (Q-58) |
| Execute | API-PAYMENT-06 / retry | Only after Stripe refund succeeds (idempotency `refund-<paymentId>`): `payments.status=refunded`, `orders.status=refunded`, `paymentStatus=refunded`; listing -> `approved` only if order was still `confirmed` (Q-52). Admin approval executes refund in same request; failure leaves request `approved` with `refundError`, retryable (FR-PAY-07/FR-ADMIN-12). |
| Failure | API-PAYMENT-06 | No state change on Stripe failure except `refundError`; `ERR_PAY_REFUND_FAILED` to admin (Q-42) |
| Freeze | API-ORDER-05/06 | `refundRequest.status=pending` OR (`approved` but not executed) => `409` (Q-53) |

Auto-refund from failed purchasability re-check uses same idempotency key and sets `paymentStatus=refunded` without admin decision.

## Invariants

- `amount === snapshot.price` in v1; amount always from DB (BR-ORDER-01).
- At most one paid payment per order (BR-PAY-08, Q-69).
- `orders.paymentStatus` changes only on terminal outcomes (BR-PAY-10).
- External Stripe calls never inside DB transaction (BR-EXT-01).

## Related docs

- [orders.md](orders.md)
- [payments.md](payments.md)
- [middleware.md](middleware.md)
- [../database/data-integrity.md](../database/data-integrity.md)
- [../domain/state-machines.md](../domain/state-machines.md)