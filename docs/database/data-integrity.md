Purpose: Specify the database-level mechanisms that keep reservations, history, approvals, and refunds consistent.

# Data integrity

> Decisions: [`../planning/open-questions-and-assumptions.md`](../planning/open-questions-and-assumptions.md). Indexes: [indexes.md](indexes.md). Enums: [`../domain/state-machines.md`](../domain/state-machines.md).

## Atomic reservation — Q-06/Q-39

`listings` is single-quantity. Checkout runs one conditional `findOneAndUpdate`:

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

- Stripe Checkout `expires_at` = 30 min; `reservedUntil` and `orders.expiresAt` = expiry + 5 min.
- `checkout.session.expired` webhook clears `reservedBy`/`reservedUntil` early.
- A listing whose `reservedUntil < now` is free without a cron job (lazy expiry).
- A second buyer's `findOneAndUpdate` returns `null` → `409`; no order is created.

## Lazy stale-order cancellation — Q-39

`pending` orders with `expiresAt < now` and no paid payment are cancelled when:
1. anyone attempts to reserve that listing, or
2. the buyer opens the order.

No background job runs. The cancelled order gets a timeline entry with `byRole`/`byUserId` (Q-16/B).

## Cancellation cleanup & purchasability re-check — Q-50/Q-51

Any cancellation (buyer cancel, lazy stale, admin listing removal, seller ban) runs in one service call:
1. `stripe.checkout.sessions.expire(sessionId)`.
2. Clear `listings.reservedBy`/`reservedUntil` and `orders.expiresAt`.
3. Append a timeline entry with the acting role.

At callback/webhook, re-check purchasability: order must be `pending`, listing `approved`, seller not banned, and `reservedBy` must equal the buyer. If any guard fails, record the payment `paid`, run an automatic Stripe refund, set `order.status=cancelled` and `orders.paymentStatus=refunded`, and leave the listing as-is (Q-50).

## Retry reservation — Q-56

A retry for the same order extends `reservedUntil`/`expiresAt` only while the current hold belongs to this buyer and is unexpired. Otherwise re-acquire atomically using the conditional update above; a competing holder returns `409`.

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

## Transactions — Q-49, Q-42

Requires MongoDB Atlas replica set (transactions are not supported on standalone).

| Operation | Atomic writes |
|---|---|
| Seller approval | Target `sellerApplications.status → approved`, `users.role`/`sellerStatus` update, notification insert. Guard: target `status=pending` AND `nidOrDocument != null`. Partial failure rolls back all three. |
| Admin promotion | If an open pending application exists, close it as `approved` (`reviewedBy`, `reviewedAt`); otherwise insert an approved record; update user; all in one transaction. |
| Refund completion | Stripe refund succeeds → `payments.status=refunded`, `orders.status=refunded`, listing back to `approved`, notification; on gateway failure nothing changes. |

## Uniqueness guarantees

| Invariant | Mechanism |
|---|---|
| Unique email | Unique index `users.email`. |
| Unique transaction id | Unique index `payments.transactionId`. |
| One review per order | Unique index `reviews.orderId`. |
| At most one paid payment per order | Partial unique index `payments.orderId` where `status=paid` (Q-43). |
| At most one pending application per user | Partial unique index `sellerApplications.userId` where `status=pending` (Q-49). |

## Ban propagation — Phase 2 requirement 1

On ban/unban, write `users.isBanned` and the denormalized `listings.sellerIsBanned` in the same transaction so public search stays a single-collection query. In-flight orders remain visible to admin (Q-07).

## Webhook integrity — Q-42

Verify `stripe-signature` against the **raw** request body; mount the webhook route with raw body parsing before the JSON parser. Both callback and webhook handlers are idempotent by `transactionId` and by the partial paid index.

## Related docs

- [indexes.md](indexes.md)
- [collections/listings.md](collections/listings.md)
- [collections/orders.md](collections/orders.md)
- [../api/payment-flow.md](../api/payment-flow.md)
