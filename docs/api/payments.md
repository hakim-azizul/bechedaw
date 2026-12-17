Purpose: Define payment retry, callback, webhook, history, detail, and refund execution endpoints.

# Payment endpoints

> Primary flow: [payment-flow.md](payment-flow.md). Callback and webhook are public but verified server-side.

## API-PAYMENT-01 — `POST /api/payments/retry`

| Item | Detail |
|---|---|
| Auth | Bearer + DB user, buyer owner of order |
| Request | `{ "orderId" }` |
| Validation | Existing `failed` attempt and no paid record; reservation held by buyer and unexpired → extend; else re-acquire atomically; other holder → `409` (Q-56) |
| Success | `200 { "checkoutUrl", "expiresAt" }`; `orders.paymentStatus` unchanged (Q-55) |
| Errors | `409 ERR_RESERVATION_HELD`, `409 ERR_ORDER_PAID`, `403` |
| FR · BR | FR-PAY-14, FR-PAY-13, FR-PAY-09, FR-PAY-05 · BR-ORDER-09, BR-ORDER-10 |

## API-PAYMENT-02 — `GET /api/payments/callback`

| Item | Detail |
|---|---|
| Auth | Public; Stripe `session_id` verified via Stripe API server-side |
| Request | `?session_id=...` |
| Validation | Retrieve session, check `payment_status=paid`; idempotency by unique `transactionId` and partial paid index; purchasability re-check (Q-50) |
| Success | `302` redirect to `PAYMENT_SUCCESS_URL` with status flag; payment/order updated |
| Errors | `302` with error flag on failed re-check; `400 ERR_INVALID_SESSION` |
| FR · BR | FR-PAY-02, FR-PAY-12 · BR-PAY-01, BR-PAY-02, BR-PAY-03, BR-ORDER-07 |

## API-PAYMENT-03 — `POST /api/payments/webhook`

| Item | Detail |
|---|---|
| Auth | Public; `stripe-signature` verified against raw body mounted before JSON parser (BR-PAY-07) |
| Request | Raw Stripe event body |
| Validation | Signature (`400` if invalid); idempotent by event id + `transactionId` |
| Success | `200` for `checkout.session.completed` (same handler as callback) and `checkout.session.expired` (release reservation/cancel order) |
| Errors | `400 ERR_INVALID_SIGNATURE` |
| FR · BR | FR-PAY-03, FR-PAY-08, FR-PAY-11 · BR-PAY-02, BR-PAY-07, BR-ORDER-07 |

## API-PAYMENT-04 — `GET /api/payments/:id`

| Item | Detail |
|---|---|
| Auth | Owner (buyer/seller of order) or Admin |
| Request | `:id` |
| Success | `200 { "transactionId", "amount", "method": "stripe", "status", "gatewayResponse" }` |
| Errors | `403`, `404` |
| FR · BR | FR-PAY-04, FR-PAY-06 · BR-PAY-04 |

## API-PAYMENT-05 — `GET /api/payments/history`

| Item | Detail |
|---|---|
| Auth | Owner or Admin |
| Request | `?orderId&page&limit` or `?scope=mine|sales|all` |
| Success | `200` paginated attempts with id, amount, method, status, createdAt |
| Errors | `403` |
| FR · BR | FR-PAY-06 · BR-DATA-02 |

## API-PAYMENT-06 — `POST /api/payments/:id/refund`

| Item | Detail |
|---|---|
| Auth | Admin |
| Request | `{ "refundRequestId": string }` |
| Validation | Approved `refundRequest`; Stripe refund must succeed before any status change; idempotent |
| Success | `200 { "paymentStatus": "refunded" }`; `orders.status=refunded`; listing → `approved` only if order was `confirmed` (Q-52) |
| Errors | `409 ERR_REFUND_FAILED` (no state change, admin sees error), `403` |
| FR · BR | FR-PAY-07, FR-PAY-10, FR-ORDER-13 · BR-PAY-06, BR-PAY-09 |

## Related docs

- [payment-flow.md](payment-flow.md)
- [middleware.md](middleware.md)
- [../database/collections/payments.md](../database/collections/payments.md)
