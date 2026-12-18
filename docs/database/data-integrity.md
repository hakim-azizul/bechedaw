Purpose: Specify the database-level mechanisms that keep reservations, history, approvals, and refunds consistent.

# Data integrity

> Decisions: [`../planning/open-questions-and-assumptions.md`](../planning/open-questions-and-assumptions.md). Indexes: [indexes.md](indexes.md). Enums: [`../domain/state-machines.md`](../domain/state-machines.md).

## Constants & money helper

- `CHECKOUT_SESSION_TTL_MIN = 31` (Stripe requires at least 30 minutes after creation, Q-62).
- `reservedUntil` and `orders.expiresAt` = Stripe session expiry + 5 min.
- ONE shared money helper converts major units to minor units with `Math.round(amount * 10^exponent)`; currency exponent comes from config (Q-32 OPEN).

## Atomic reservation — Q-06/Q-39/Q-63

`listings` is single-quantity. Stale-order cancellation for the target listing runs BEFORE the reservation attempt (Q-63). Checkout then runs one conditional `findOneAndUpdate`:

```js
filter = {
  _id: listingId,
  status: 'approved',
  sellerIsBanned: false,
  deletedAt: null,
  sellerId: { $ne: buyerId },
  $or: [
    { reservedBy: null },
    { reservedUntil: { $lt: now } },
    { reservedBy: buyerId, reservedUntil: { $gte: now } }
  ]
}
update = {
  $set: {
    reservedBy: buyerId,
    reservedUntil: new Date(sessionExpiry + 5 * 60 * 1000)
  }
}
orderUpdate = { $set: { expiresAt: new Date(sessionExpiry + 5 * 60 * 1000) } }
```

- Stripe Checkout `expires_at` uses `CHECKOUT_SESSION_TTL_MIN`; `reservedUntil` and `orders.expiresAt` = expiry + 5 min.
- `checkout.session.expired` webhook clears `reservedBy`/`reservedUntil` early and sets the payment attempt `pending -> failed`.
- A listing whose `reservedUntil < now` is free without a cron job (lazy expiry).
- A `null` reservation result triggers a re-read of the listing to return `ERR_LISTING_RESERVED` (held by another buyer) vs `ERR_LISTING_UNAVAILABLE` (not approved/banned/deleted/sold) (Q-66).
- Compensation: if order insert or Stripe session creation fails after reservation, release the reservation and cancel the order in the catch path (Q-62).

## Lazy stale-order cancellation — Q-39/Q-65

`pending` orders with `expiresAt < now` and no paid payment are cancelled when:
1. anyone attempts to reserve that listing (BEFORE the reservation attempt), or
2. the buyer opens the order.

Before cancelling, retrieve the Stripe session status. Call `sessions.expire`; if Stripe reports the session is already complete, run the confirmation handler instead of cancelling (Q-65). No background job runs. The cancelled order gets a timeline entry with `byRole`/`byUserId` (Q-16/B).

## Cancellation cleanup & purchasability re-check — Q-50/Q-51/Q-59/Q-64

Any cancellation (buyer cancel, lazy stale, admin listing removal, seller ban) runs in one service call:
1. Retrieve session status / call `stripe.checkout.sessions.expire(sessionId)`; if already complete, run confirmation instead (Q-65).
2. Clear `listings.reservedBy`/`reservedUntil` and `orders.expiresAt`.
3. Append a timeline entry with the acting role.

At callback/webhook, locate the order via `orders.sessionId` in OUR database (never query string or Stripe metadata). Re-check purchasability (Q-59/Q-64): order must be `pending`, listing `approved`, seller not banned, `reservedBy == buyerId`, and `session.amount_total` must equal the minor-unit form of `order.amount` and `session.currency` must equal `order.currency`. Any mismatch counts as failure (refund path) and is logged for admin. On failure, record the payment `paid`, run an automatic Stripe refund (idempotency key `refund-<paymentId>`), set `order.status=cancelled` and `orders.paymentStatus=refunded`; if auto-refund fails keep payment `paid` with `refundError` (needs-attention, retryable) (Q-61).

## Retry reservation — Q-56/Q-63

A retry for the same order first expires the old live session, then creates a new one (Q-63). It extends `reservedUntil`/`expiresAt` only while the current hold belongs to this buyer and is unexpired. Otherwise re-acquire atomically using the conditional update above; a competing holder returns `409`. Stale-order cancellation runs BEFORE the reservation attempt.

## Refund listing outcome — Q-52

After a successful Stripe refund, the listing returns to `approved` only if the order was still `confirmed`. Refunds from `shipped` or `delivered` leave the listing `sold`; the seller creates a new listing for resale.

## Soft delete — Q-46

- Listing deletion sets `deletedAt = now`; the row is never removed.
- Deletion is blocked while a reservation is active or an order is in `pending | confirmed | shipped`.
- `sold` listings are read-only.
- All public queries require `{ status: 'approved', sellerIsBanned: false, deletedAt: null }`.
- Orders and reviews keep snapshots and listing references, so history and trust-score aggregation survive.

## Snapshots — Q-10

At checkout copy `title`, `price`, `image`, `sellerName` into `orders.snapshot`. The order `amount` is always read from the DB listing price; frontend price values are ignored. Editing or deleting a listing never mutates an existing order.

## Transactions — Q-49, Q-42, Q-60, Q-66

Requires MongoDB Atlas replica set (transactions are not supported on standalone).

| Operation | Atomic writes |
|---|---|
| Seller approval | Target `sellerApplications.status → approved`, `users.role`/`sellerStatus` update, notification insert. Guard: target `status=pending` AND `nidOrDocument != null`. Partial failure rolls back all three. |
| Admin promotion | If an open pending application exists, close it as `approved` (`reviewedBy`, `reviewedAt`); otherwise insert an approved record; update user; all in one transaction. |
| Payment confirmation (Q-60) | Conditional `{ transactionId, status:'pending' } -> paid`; set order `confirmed` + `paymentStatus=paid`, listing `sold`, timeline entries, notifications. Duplicate paid-index key error → refund the duplicate attempt and set that payment row `pending -> refunded` with `refundReason='duplicate_payment'` (idempotent). |
| Ban / unban (Q-66) | Write `users.isBanned` and `listings.sellerIsBanned` in the same transaction. After commit: cancel seller's pending orders and expire sessions; revoke BetterAuth sessions (Q-67). |
| Refund completion | Stripe refund succeeds → `payments.status=refunded` (+ `stripeRefundId`), `orders.status=refunded`, listing back to `approved` only if order was `confirmed`, notification; on gateway failure nothing changes and `refundRequest.refundError` is recorded for retry. |

**Rule:** Stripe/external calls never run inside a DB transaction. Commit DB state first, then perform Stripe cleanup (expire sessions, refunds) with idempotent retries; the purchasability re-check is the safety net (Q-66).

## Uniqueness guarantees

| Invariant | Mechanism |
|---|---|
| Unique email | Unique index `users.email`. |
| Unique transaction id | Unique index `payments.transactionId`. |
| One review per order | Unique index `reviews.orderId`. |
| At most one paid payment per order | Partial unique index `payments.orderId` where `status=paid` (Q-43). |
| At most one pending application per user | Partial unique index `sellerApplications.userId` where `status=pending` (Q-49). |
| One pending order per listing | Partial unique index `orders.listingId` where `status=pending` (Q-63). |
| Order lookup by Stripe session | Unique/sparse index `orders.sessionId` (Q-59). |

## Ban propagation — Phase 2 requirement 1 / Q-66

On ban/unban, write `users.isBanned` and the denormalized `listings.sellerIsBanned` in the same transaction so public search stays a single-collection query. After commit, cancel the seller's pending orders and expire their Stripe sessions (idempotent cleanup). Revoke the user's BetterAuth sessions; Next.js route guards honor `isBanned` (Q-67). In-flight confirmed/shipped orders remain visible to admin (Q-07).

## Webhook integrity — Q-42/Q-60

Verify `stripe-signature` against the **raw** request body; mount the webhook route with raw body parsing before the JSON parser. Callback and webhook handlers are idempotent by `transactionId` and by the partial paid index. Handlers require `payment_status === 'paid'` (Q-62). Webhook events: `checkout.session.completed`, `checkout.session.expired`, `charge.refunded` (idempotent safety net).

## Related docs

- [indexes.md](indexes.md)
- [collections/listings.md](collections/listings.md)
- [collections/orders.md](collections/orders.md)
- [../api/payment-flow.md](../api/payment-flow.md)
