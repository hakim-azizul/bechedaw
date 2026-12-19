Purpose: Record the single-quantity reservation mechanism and lazy expiry.

# ADR-005: Atomic reservation with lazy expiry

- **Context:** Two buyers can click Buy Now on the same single-quantity listing; a scheduler was undesirable (Q-06, Q-39).
- **Decision:** Checkout uses one conditional `findOneAndUpdate` on `listings` setting `reservedBy`/`reservedUntil` (Stripe session expiry, set by `CHECKOUT_SESSION_TTL_MIN`, + 5 min). `checkout.session.expired` releases early, and a cancelled payment shortens the reservation (Q-107). Expired reservations are treated as free on access; no cron job. Lost-reservation callbacks record payment, auto-refund, and cancel the order.
- **Consequences:** No background worker; stale orders resolve on access; reservation fields are brief extensions.
- **Alternatives:** Last payment wins (rejected: double-sell).

## Related docs

- [../../database/data-integrity.md](../../database/data-integrity.md)
- [../../domain/state-machines.md](../../domain/state-machines.md)
