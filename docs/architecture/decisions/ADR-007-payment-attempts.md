Purpose: Record payment-attempt record semantics and the paid-payment uniqueness guarantee.

# ADR-007: One payment record per attempt

- **Context:** Retries after failures and racing callback/webhook paths can create duplicate payments (Q-43).
- **Decision:** Each attempt inserts a new `payments` record; `failed` is terminal. `orders.paymentStatus` mirrors the latest attempt. A partial unique index on `orderId` where `status=paid` allows at most one successful payment per order; `transactionId` remains unique.
- **Consequences:** Payment history is auditable; the database enforces the invariant under races.
- **Alternatives:** Reuse one record per order (rejected: loses attempt history).

## Related docs

- [../../database/collections/payments.md](../../database/collections/payments.md)
- [../../database/indexes.md](../../database/indexes.md)
