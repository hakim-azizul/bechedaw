Purpose: Specify the database-level mechanisms that keep reservations, history, approvals, and refunds consistent.

# Data integrity

> Decisions: [`../planning/open-questions-and-assumptions.md`](../planning/open-questions-and-assumptions.md). Indexes: [indexes.md](indexes.md). Enums: [`../domain/state-machines.md`](../domain/state-machines.md).

## Constants & money helper

- `CHECKOUT_SESSION_TTL_MIN = 31` (Stripe requires at least 30 minutes after creation, Q-62).
- `reservedUntil` and `orders.expiresAt` = 10 minutes from the start of the payment (Q-108). After a cancelled payment both become earlier (Q-107, [payment-flow.md](../api/payment-flow.md) section 5).
- ONE shared money helper converts major units to minor units with `Math.round(amount * 10 ** exponent)` (JS `**`, not `^`); currency exponent comes from config (Q-32).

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
    reservedUntil: new Date(now + 10 * 60 * 1000)
  }
}
orderUpdate = { $set: { expiresAt: reservedUntil } }
```

- Stripe Checkout `expires_at` uses `CHECKOUT_SESSION_TTL_MIN`; `reservedUntil` and `orders.expiresAt` end earlier, after 10 minutes (Q-108).
- `checkout.session.expired` webhook clears `reservedBy`/`reservedUntil` early and sets the payment attempt `pending -> failed`.
- A listing whose `reservedUntil < now` is free without a cron job (lazy expiry).
- A `null` reservation result triggers a re-read of the listing to return `ERR_OWN_LISTING` (buyer is the seller, Q-45), `ERR_LISTING_RESERVED` (held by another buyer), or `ERR_LISTING_UNAVAILABLE` (not approved/banned/deleted/sold) (Q-66/Q-71e).
- Compensation: if order insert or Stripe session creation fails after reservation, release the reservation and cancel the order in the catch path (Q-62).

## Lazy stale-order cancellation — Q-39/Q-65

`pending` orders with `expiresAt < now` and no paid payment are cancelled when:
1. anyone attempts to reserve that listing (BEFORE the reservation attempt), or
2. the buyer opens the order, or
3. the seller edits the price or content of the listing, or deletes it (Q-108).

Before cancelling, retrieve the Stripe session status. Call `sessions.expire`; if Stripe reports the session is already complete, run the confirmation handler instead of cancelling (Q-65). When a stale pending order is cancelled, its `pending` payment row becomes `failed` (Q-71c). No background job runs. The cancelled order gets a timeline entry with `byRole`/`byUserId` (Q-16/B).

## Cancellation cleanup & purchasability re-check — Q-50/Q-51/Q-59/Q-64/Q-68/Q-70

Any cancellation (buyer cancel, lazy stale, admin listing removal, seller ban, buyer ban) runs in one service call:
1. Retrieve session status / call `stripe.checkout.sessions.expire(sessionId)`; if already complete, run confirmation instead (Q-65).
2. Clear `listings.reservedBy`/`reservedUntil` and `orders.expiresAt`; mark the order's current pending payment row `failed` when the cancellation is stale/cancel path (Q-71c).
3. Append a timeline entry with the acting role.

At callback/webhook, locate the order via `payments.transactionId` (= Stripe session id, unique) then `payments.orderId` (Q-68). `orders.sessionId` is the CURRENT live session only. `checkout.session.expired` marks only that attempt `pending -> failed`; it cancels order + releases reservation ONLY if `orders.sessionId == session.id` (retry-caused expires never touch order/reservation).

Re-check purchasability (Q-59/Q-64/Q-70): order `pending`, listing `approved`, seller not banned, **buyer not banned**, `reservedBy == buyerId`, and amount/currency match (`session.amount_total` == minor-unit `order.amount`, `session.currency` == `order.currency`). Any mismatch/failure is logged for admin. On failure: record payment `paid`, auto-refund (idempotency `refund-<paymentId>-<attemptN>`), order `cancelled`, `orders.paymentStatus=refunded`; if auto-refund fails keep payment `paid` with `refundError` (needs-attention, retryable) (Q-61).

## Retry reservation — Q-56/Q-63/Q-72

Order of operations (Q-72): create the new session, write the DB (new payment row, `orders.sessionId`, extended hold), and only then expire the old session. If `expire(oldSession)` reports it is already complete, run the confirmation handler for the old session and expire the new one. The retry extends `reservedUntil`/`expiresAt` only while the current hold belongs to this buyer and is unexpired; else re-acquire atomically (stale-order cancellation runs BEFORE reservation attempt). Competing holder returns `409`. `orders.sessionId` is updated to the new current session only when a new session is created.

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
| Payment confirmation (Q-69) | ONE tx in order: (1) payments conditional `{transactionId,status:'pending'}->paid` (no match=no-op); (2) listings `updateOne({_id,status:'approved',reservedBy:buyerId,sellerIsBanned:false,deletedAt:null}, sold+clear reservation)` matchedCount 0 => abort; (3) orders `updateOne({_id,status:'pending'}, confirmed+paymentStatus paid+timeline)` matchedCount 0 => abort; (4) notifications. On abort run purchasability-failure path after tx. Duplicate paid-index key error aborts tx; after tx set `refundReason='duplicate_payment'`, Stripe refund, move row `pending->refunded` only after refund succeeds; if refund fails row stays `pending` with `refundError` (needs-attention). |
| Ban / unban (Q-66/Q-70) | Write `users.isBanned` and `listings.sellerIsBanned` in the same transaction. After commit: cancel seller's pending orders AND the banned user's own pending buyer orders, expire sessions, release reservations; revoke BetterAuth sessions (Q-67). |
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
| One order per live Stripe session | Partial unique index `orders.sessionId` (Q-71a); lookup goes through `payments.transactionId` (Q-68). |

## Ban propagation — Phase 2 requirement 1 / Q-66 / Q-70

On ban/unban, write `users.isBanned` and the denormalized `listings.sellerIsBanned` in the same transaction so public search stays a single-collection query. After commit, cancel the seller's pending orders AND the banned user's own pending buyer orders, expire their Stripe sessions, release reservations (idempotent cleanup). Revoke the user's BetterAuth sessions; Next.js route guards honor `isBanned` (Q-67). In-flight confirmed/shipped orders remain visible to admin (Q-07).

## Webhook integrity — Q-42/Q-60/Q-68/Q-72/Q-73

Verify `stripe-signature` against the **raw** request body; mount the webhook route with raw body parsing before the JSON parser. Callback and webhook handlers are idempotent by `transactionId` and by the partial paid index. Handlers require `payment_status === 'paid'` (Q-62). Order lookup: `payments.transactionId` -> `payments.orderId` (Q-68). Webhook events: `checkout.session.completed` (process via payments lookup), `checkout.session.expired` (mark attempt failed; cancel/release only if current session), `charge.refunded` (idempotent safety net).

## Related docs

- [indexes.md](indexes.md)
- [collections/listings.md](collections/listings.md)
- [collections/orders.md](collections/orders.md)
- [../api/payment-flow.md](../api/payment-flow.md)
