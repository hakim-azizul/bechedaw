Purpose: Specify the checkout, verification, retry, cancellation, and refund payment flows with exact filters and idempotency rules.

# Payment flow

```mermaid
sequenceDiagram
    participant B as Buyer UI
    participant O as Express /orders
    participant D as MongoDB
    participant S as Stripe
    participant P as Express /payments

    B->>O: POST /api/orders/checkout (listingId, shippingAddress, buyerContact)
    O->>D: findOneAndUpdate conditional reserve (listingId, buyerId)
    D-->>O: reservedBy=buyer or null
    O->>D: insert order (pending, unpaid, snapshot, expiresAt, currency)
    O->>S: checkout.sessions.create (expires_at = now+30min)
    S-->>O: session id + url
    O->>D: set sessionId on order
    O-->>B: 201 { checkoutUrl, orderId }
    B->>S: Hosted Checkout
    S-->>P: GET /api/payments/callback?session_id=...
    P->>S: retrieve session (server-side verify)
    P->>D: purchasability re-check
    alt all guards pass
        P->>D: payment paid, order confirmed, paymentStatus=paid, listing sold
    else guard fails
        P->>D: payment paid, order cancelled, paymentStatus=refunded
        P->>S: refund paymentIntent (auto-refund)
    end
    P-->>B: redirect to frontend success page
    S-->>P: POST /api/payments/webhook (safety net, raw body)
```

## 1. Checkout — `POST /api/orders/checkout`

| Step | Detail |
|---|---|
| Auth | `requireNotBanned`, buyer (User or Seller acting as buyer) |
| Guards | `buyerId != listing.sellerId`; listing `status=approved`, `sellerIsBanned=false`, `deletedAt=null`; not reserved by another buyer; seller not banned |
| Reservation filter | `{ _id: listingId, status:'approved', sellerIsBanned:false, deletedAt:null, sellerId:{ $ne: buyerId }, $or:[ { reservedBy:null }, { reservedUntil:{ $lt: now } }, { reservedBy: buyerId, reservedUntil:{ $gte: now } } ] }` |
| Atomic update | `$set: { reservedBy: buyerId, reservedUntil: new Date(sessionExpiry + 5min) }`; `null` result → `409` |
| Order insert | `status=pending`, `paymentStatus=unpaid`, `amount = snapshot.price = listing.price`, `snapshot{title,price,image,sellerName}`, `expiresAt = sessionExpiry + 5min`, `currency`, `buyerContact`, `timeline[0]` with `byRole=buyer` |
| Stripe | `checkout.sessions.create({ expires_at: now + 30min })`; store `sessionId` |
| Response | `201 { orderId, checkoutUrl }`; `ERR_ORDER_NOT_PURCHASABLE` → `409` |

No `order_placed` notification at creation; it fires at `pending → confirmed` (Q-58).

## 2. Callback — `GET /api/payments/callback?session_id=...`

1. Retrieve session with Stripe API using server key; verify `payment_status=paid`.
2. Idempotency: unique `transactionId`; partial unique index on `payments.orderId` where `status=paid`; replay is a no-op returning the same result.
3. Purchasability re-check (Q-50): order `status=pending`, listing `approved`, seller not banned, `reservedBy == buyerId`, `expiresAt > now`.
4. Pass → insert `payments` record `paid`, order `confirmed`, `paymentStatus=paid`, listing `sold`, timeline entries, `order_placed` + `payment_success` notifications.
5. Fail → insert `payments` record `paid`, auto-refund via Stripe, order `cancelled`, `paymentStatus=refunded`, release reservation (Q-50).
6. Redirect to `PAYMENT_SUCCESS_URL` with a status flag; never expose raw gateway data.

## 3. Webhook — `POST /api/payments/webhook`

- Raw body parser mounted before JSON parser; verify `stripe-signature` (BR-PAY-07) → invalid `400`.
- `checkout.session.completed` → same idempotent handler as callback (BR-PAY-02).
- `checkout.session.expired` → release reservation early (Q-39); cancel the pending order and expire the session if still live (Q-50).
- Unknown event types → `200` with no state change.

## 4. Retry — `POST /api/payments/retry`

- If reservation still held by this buyer and `expiresAt > now`: create new session, extend `reservedUntil`/`expiresAt` to new expiry + 5 min; `orders.paymentStatus` unchanged (Q-55).
- Else re-acquire atomically with the checkout filter; competing holder → `409`.
- `failed` is terminal for the old record; each attempt is a new `payments` row (Q-43/Q-56).

## 5. Cancel — `POST /api/orders/:id/cancel`

- Guard: no paid payment; confirmation dialog on client.
- Call `stripe.checkout.sessions.expire(sessionId)`, clear `reservedBy`/`reservedUntil`/`expiresAt`, append timeline entry (Q-50).
- Admin listing removal (`API-LISTING-11`) and seller ban (`API-USER-05`) run the same cleanup for affected pending orders (Q-51); confirmed/shipped orders continue.

## 6. Refund request / decision / execution

| Step | Endpoint | Guard |
|---|---|---|
| Buyer requests | `API-ORDER-07` | Paid order; no existing `refundRequest`; before `delivered` or `deliveredBy=seller` within 3 days; `status=pending` |
| Admin decides | `API-ORDER-11` | `pending → approved\|rejected` with `decidedBy`, `decidedAt`, `adminNote`; notification type `order_status` (Q-58) |
| Execute | `API-PAYMENT-06` | Only after Stripe refund succeeds: `payments.status=refunded`, `orders.status=refunded`, `paymentStatus=refunded`; listing → `approved` only if order was `confirmed`, else stays `sold` (Q-52) |
| Failure | `API-PAYMENT-06` | No state change; `ERR_PAY_REFUND_FAILED` shown to admin (Q-42) |
| Freeze | ship/deliver endpoints | `refundRequest.status=pending` → `409` (Q-53) |

Auto-refund from a failed purchasability re-check runs immediately and sets `paymentStatus=refunded` without an admin decision.

## Invariants

- `amount === snapshot.price` in v1; amount always from DB (BR-ORDER-01).
- At most one paid payment per order (BR-PAY-08).
- `orders.paymentStatus` only changes on terminal outcomes (BR-PAY-10).

## Related docs

- [orders.md](orders.md)
- [payments.md](payments.md)
- [middleware.md](middleware.md)
- [../database/data-integrity.md](../database/data-integrity.md)
