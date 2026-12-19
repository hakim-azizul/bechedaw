Purpose: Specify the checkout, verification, retry, cancellation, and refund payment flows with exact filters and idempotency rules.

# Payment flow

> Single source of truth: enums/transitions in [../domain/state-machines.md](../domain/state-machines.md), fields in [../database/collections/](../database/collections/), BRs in [../domain/business-rules.md](../domain/business-rules.md). Constants: `CHECKOUT_SESSION_TTL_MIN = 31` (BR-PAY-14); currency exponent from config (Q-32).

```mermaid
sequenceDiagram
    participant B as Buyer UI
    participant O as Express /orders
    participant D as MongoDB
    participant S as Stripe
    participant P as Express /payments

    B->>O: POST /api/orders/checkout (listingId, shippingAddress, buyerContact)
    O->>D: cancel stale pending order first (if any)
    O->>D: findOneAndUpdate conditional reserve
    O->>D: insert order (pending, unpaid, snapshot)
    O->>S: checkout.sessions.create (expires_at=now+CHECKOUT_SESSION_TTL_MIN min, client_reference_id=orderId)
    S-->>O: session id + url
    O->>D: ONE DB write: insert payment row (pending, transactionId=session.id) + set orders.sessionId
    O-->>B: 200/201 { checkoutUrl, orderId }
    B->>S: Hosted Checkout (cancel_url -> frontend payment-cancel page, section 5)
    S-->>P: GET /api/payments/callback?session_id=...
    P->>S: retrieve session (payment_status=paid)
    P->>D: locate payment by transactionId, then order by payment.orderId
    P->>D: conditional confirmation tx (payment/listing/order)
    alt all guards pass
        P->>D: payment paid, listing sold, order confirmed/paymentStatus=paid
        P-->>B: 302 redirect ?status=confirmed&orderId=<id>
    else guard fails / orphan paid session
        P->>S: refund via payment intent (idempotent)
        P->>D: record paid+refunded/cancelled (or log orphan)
        P-->>B: 302 redirect ?status=refunded&orderId=<id>
    end
    S-->>P: POST /api/payments/webhook (raw body, same idempotent handler)
```

## 1. Checkout - `POST /api/orders/checkout` (Q-72/Q-75)

| Step | Detail |
|---|---|
| Auth | `requireNotBanned`, buyer (User or Seller acting as buyer) (FR-ORDER-01) |
| Guards | `buyerId != listing.sellerId`; listing `approved`, `sellerIsBanned=false`, `deletedAt=null`; buyer not banned; seller not banned (BR-AUTH-06, BR-ORDER-11) |
| One pending order | Partial unique index on orders `{listingId}` where `status='pending'` (Q-63). If buyer already has a non-stale pending order for this listing: if its current session is still open return `200 { checkoutUrl, orderId }` (same session); otherwise use retry flow. Both save the address and contact that were just sent. Never create a second order (Q-75). |
| Stale-first | If an existing pending order is stale (`expiresAt < now`), cancel it BEFORE reservation attempt: retrieve session status, call `sessions.expire` only when not complete, release reservation, mark that attempt's pending payment row `failed`, timeline entry (Q-65/Q-71c). |
| Reservation filter (atomic) | `{ _id: listingId, status:'approved', sellerIsBanned:false, deletedAt:null, sellerId:{ $ne: buyerId }, $or:[ { reservedBy:null }, { reservedUntil:{ $lt: now } }, { reservedBy: buyerId, reservedUntil:{ $gte: now } } ] }` |
| Atomic update | `$set: { reservedBy: buyerId, reservedUntil: new Date(now + 10*60*1000) }` (Q-108; shorter than the Stripe session). `null` => re-read listing and return `ERR_OWN_LISTING` / `ERR_LISTING_RESERVED` / `ERR_LISTING_UNAVAILABLE` (Q-45/Q-71e). |
| Order insert | `status=pending`, `paymentStatus=unpaid`, `amount = snapshot.price = listing.price` (BR-ORDER-01), snapshot, `expiresAt = reservedUntil`, `currency` (Q-32), `buyerContact`, `timeline[0]` byRole=buyer. |
| Stripe session | Create Stripe session with `expires_at = now + CHECKOUT_SESSION_TTL_MIN*60`, `allowed_payment_method_types:['card']` (Stripe's replacement for `payment_method_types`, Q-62), `client_reference_id=orderId`, `success_url=<backend callback>`, `cancel_url=<frontend payment-cancel page>` (section 5). |
| DB write (one write) | Then ONE DB write inserts payment row (`orderId`, `amount`, `method='stripe'`, `status='pending'`, `transactionId=session.id`, `gatewayResponse.paymentIntentId` may be null at creation) and sets `orders.sessionId = session.id` (CURRENT live session). |
| Compensation | If Stripe cannot create the session: `503 ERR_PAY_UNAVAILABLE`, release reservation, cancel order. If that DB write fails: expire the Stripe session, release reservation, cancel order (and mark any created pending payment row failed as applicable). No external Stripe calls inside DB tx (BR-EXT-01). |
| Response | `201 { orderId, checkoutUrl, expiresAt }` (or `200` when reusing existing open session). |

## 2. Callback - `GET /api/payments/callback?session_id=...` (API-PAYMENT-02)

1. Retrieve session with Stripe API (server key). Require `payment_status === 'paid'` (BR-PAY-14). Read `session.amount_total`, `session.currency`, and `payment_intent`. A session whose `success_url` does not belong to this server is ignored (Q-106).
2. Locate attempt by `payments.transactionId == session.id`; then load order by `payments.orderId` (Q-68). Never locate by `orders.sessionId`, never trust query metadata.
3. **Orphan paid session (Q-72):** if no payments row exists for this session id, or its row is already `failed`, but session is paid, refund via payment intent (idempotent), log for admin, redirect `status=refunded`.
4. Amount/currency verification (Q-59/Q-71b): `session.amount_total === Math.round(order.amount * 10 ** exponent)` and `session.currency` matches `order.currency`. Mismatch => purchasability failure path (logged for admin).
5. Store `gatewayResponse.paymentIntentId` from retrieved session (Q-73) when available.
6. Confirmation is ONE conditional MongoDB transaction (Q-69, BR-PAY-15):
   - (1) `payments.updateOne({ transactionId: session.id, status:'pending' }, { $set: { status:'paid', gatewayResponse.paymentIntentId, ... } })` — no match => no-op/already handled.
   - (2) `listings.updateOne({ _id: order.listingId, status:'approved', reservedBy: order.buyerId, sellerIsBanned:false, deletedAt:null }, { $set: { status:'sold', reservedBy: null, reservedUntil: null } })`; the buyer must not be banned (BR-ORDER-11) — `matchedCount==0` => abort.
   - (3) `orders.updateOne({ _id: order._id, status:'pending' }, { $set: { status:'confirmed', paymentStatus:'paid' }, $push: { timeline: ... } })` — `matchedCount==0` => abort.
   - (4) create notifications (`order_placed` to seller, `payment_success` to buyer).
7. Abort / purchasability failure (after tx): in one transaction record payment `paid` with a `refundError` that says the refund has not finished, set order `cancelled`, release reservation. Then run Stripe refund (Q-73 rule) and set payment and `paymentStatus` to `refunded`, and notify the buyer (`order_status`); if auto-refund fails keep payment `paid` with `refundError` (needs-attention, Q-61/BR-PAY-16).
8. Duplicate paid-index key error aborts tx (Q-69): after tx set `refundReason='duplicate_payment'`, run Stripe refund (Q-73 rule), move row `pending -> refunded` only after refund succeeds; if refund fails row stays `pending` with `refundError` and appears in needs-attention.
9. Redirect to `PAYMENT_SUCCESS_URL` with `status=confirmed|refunded|pending` and `orderId` (never raw gateway data). Frontend shows matching message (Q-75). If Stripe or the database fails here, redirect with `status=pending`: the webhook finishes the work.

## 3. Webhook - `POST /api/payments/webhook` (API-PAYMENT-03)

- Mount with raw body parser before JSON parser; verify `stripe-signature` against raw body (BR-PAY-07). Invalid signature => `400`.
- Idempotent by `transactionId` / event handling; duplicate deliveries are no-ops.
- `checkout.session.completed`: same handler as callback (lookup via `payments.transactionId` -> `payments.orderId`); includes orphan paid-session refund/log handling (Q-72).
- `checkout.session.expired`: locate attempt by `payments.transactionId == session.id`; mark only that attempt `pending -> failed`. Cancel order + release reservation ONLY if `orders.sessionId == session.id` (current live session). Expired events caused by our own retry/compensation `expire()` must never touch order/reservation (Q-68/Q-72).
- `charge.refunded`: idempotent safety net to complete DB refund state; locate payment via `gatewayResponse.paymentIntentId` (Q-73). Only a full refund counts.
- Unknown event types => `200` no state change. An error => `500`, so Stripe delivers the event again.

## 4. Retry - `POST /api/payments/retry` (API-PAYMENT-01, Q-72)

- Auth: buyer owner; order `pending` and no paid record (the previous attempt may be failed or still open, Q-75). A blocked buyer gets `429 ERR_CHECKOUT_BLOCKED` (Q-107).
- If `expiresAt` has passed, the order is cancelled as in section 5, step 3, and the buyer gets `409` (Q-109).
- Create NEW Stripe session first.
- Then ONE DB write: insert new payment row (`transactionId=new session.id`, status `pending`) and set `orders.sessionId = new session.id`. The deadline does not change (Q-109).
- ONLY THEN expire the old session and mark its payment row `failed`. If the old session is already complete, run the confirmation handler for it first, then expire the new session and answer `409 ERR_ORDER_PAID`. If Stripe cannot expire it, the answer is `503`; should both pages be paid, the second payment is refunded (Q-60).
- `orders.paymentStatus` is unchanged by a retry (Q-55).

## 5. Leaving the payment and cancelling

### Back from Stripe without paying - `POST /api/orders/:id/leave-payment` (API-ORDER-12, Q-107)

1. One transaction, only when the order is `pending` and `isPaying=true`: set `isPaying=false`; set `expiresAt` and `listings.reservedUntil` to the earlier of `expiresAt` and `now + 5 min`; add the cancel to the buyer's counter for this listing in `rateLimits` ([middleware.md](middleware.md)).
2. "Try again" is API-ORDER-01. It reopens the same session and sets `isPaying=true`, but never moves the deadline.
3. The deadline, also the 10 minutes of a buyer who never comes back (Q-108), is checked on access only (Q-39): when the buyer opens the order (the cancel page reloads itself at 0:00), when anyone checks out the listing, or when the seller edits its price or content or deletes it. Then `sessions.expire` runs first and the listing is freed after it. If the session is already complete, the confirmation handler runs instead (Q-65). If Stripe cannot expire it, nothing is freed and the caller gets `503 ERR_PAY_UNAVAILABLE`.
4. Third cancel within 30 minutes: the order is cancelled and the listing is freed at once, in the same way as in step 3. For 30 minutes API-ORDER-01 answers this buyer with `429 ERR_CHECKOUT_BLOCKED`, and API-LISTING-03 returns `blockedUntil`.

### Cancel the order - `POST /api/orders/:id/cancel` (API-ORDER-04)

- Buyer owner; no paid payment.
- Retrieve session status first; if already complete, run confirmation handler instead of cancelling (Q-65).
- Call `stripe.checkout.sessions.expire(sessionId)`; if Stripe cannot expire it, nothing changes (`503 ERR_PAY_UNAVAILABLE`). Then clear `reservedBy`/`reservedUntil`, set order cancelled, mark pending payment row `failed` (Q-71c), append timeline entry.
- Admin listing removal (API-LISTING-11) and seller/buyer ban (API-USER-05/06 via FR-ADMIN-13) run the same idempotent cleanup for affected pending orders (Q-51/Q-70), after their own change is saved. The buyer is notified (`order_status`). Confirmed/shipped orders continue.

## 6. Refund request / decision / execution

| Step | Endpoint | Guard |
|---|---|---|
| Buyer requests | API-ORDER-07 | Paid order; no existing `refundRequest`; before `delivered` or `deliveredBy=seller` within 3 days; `status=pending` |
| Admin decides | API-ORDER-11 | `pending -> approved\|rejected` with `decidedBy`, `decidedAt`, `adminNote`; notification type `order_status` (Q-58). Approval continues to Execute in the same request (Q-61). |
| Execute | API-ORDER-11; retry API-PAYMENT-07 | Before creating Stripe refund, list existing refunds for payment intent; if successful refund exists, only complete DB state. Otherwise create Stripe refund with idempotency key `refund-<paymentId>-<attemptN>` and increment `refundAttempts` (Q-73). Only after Stripe refund success update DB: `payments.status=refunded`, `orders.status=refunded`, `paymentStatus=refunded`; listing -> `approved` only if order was still `confirmed` (Q-52). |
| Failure | API-ORDER-11 / API-PAYMENT-07 | No refund state change on Stripe failure except `refundError`; `ERR_PAY_REFUND_FAILED` to admin (Q-42) |
| Freeze | API-ORDER-05/06 | `refundRequest.status=pending` OR (`approved` but not executed) => `409` (Q-53) |

Auto-refund from failed purchasability re-check uses same Q-73 rule and sets `paymentStatus=refunded` without admin decision.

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
