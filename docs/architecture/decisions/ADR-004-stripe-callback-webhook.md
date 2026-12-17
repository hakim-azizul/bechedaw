Purpose: Record the payment verification path: backend callback primary, webhook safety net.

# ADR-004: Stripe callback + webhook

- **Context:** The brief says the gateway returns to a backend callback route; webhook delivery can be duplicated or delayed (Q-21, Q-42).
- **Decision:** Stripe `success_url` points to `GET /api/payments/callback?session_id=...`; backend verifies with the Stripe API, updates payment/order, then redirects to the frontend success page. `POST /api/payments/webhook` is a secondary safety net with `stripe-signature` verified against the raw body. Both handlers are idempotent.
- **Consequences:** Raw body parser must be mounted before the JSON parser; duplicate events are harmless.
- **Alternatives:** Frontend return page as `success_url` (rejected by Q-21).

## Related docs

- [../../api/payment-flow.md](../../api/payment-flow.md)
- [../security.md](../security.md)
