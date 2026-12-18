Purpose: Define payment retry, callback, webhook, history, detail, refund execution, and refund-retry endpoints.

# Payment endpoints

> Primary flow: [payment-flow.md](payment-flow.md). Callback and webhook are public but verified server-side. Enums/fields source of truth: [../domain/state-machines.md](../domain/state-machines.md), [../database/collections/payments.md](../database/collections/payments.md).

## API-PAYMENT-01 - `POST /api/payments/retry`

| Item | Detail |
|---|---|
| Auth | Bearer + DB user, `requireNotBanned`, buyer owner of order |
| Request | `{ "orderId" }` |
| Validation | Existing failed attempt and no paid record; expire old live session first; if `expire(oldSession)` reports session already complete, run confirmation handler instead of creating a new session (Q-71d). If reservation held by this buyer and unexpired extend; else re-acquire atomically (stale cancel before reservation). Competing holder => `409` with `ERR_OWN_LISTING`/`ERR_LISTING_RESERVED`/`ERR_LISTING_UNAVAILABLE` (Q-71e). |
| Success | `200 { "checkoutUrl", "expiresAt" }`; `orders.paymentStatus` unchanged (Q-55); `orders.sessionId` updated to new current session |
| Errors | `409 ERR_LISTING_RESERVED`, `409 ERR_LISTING_UNAVAILABLE`, `409 ERR_OWN_LISTING`, `409 ERR_ORDER_PAID`, `403 ERR_ACCOUNT_BANNED` |
| FR / BR | FR-PAY-14, FR-PAY-13, FR-PAY-09, FR-PAY-05 / BR-ORDER-09, BR-ORDER-10, BR-ORDER-14, BR-EXT-01 |

## API-PAYMENT-02 - `GET /api/payments/callback`

| Item | Detail |
|---|---|
| Auth | Public (no JWT); Stripe `session_id` verified via Stripe API server-side |
| Request | `?session_id=...` |
| Validation | Retrieve session; require `payment_status='paid'`; locate attempt by `payments.transactionId == session.id` then order by `payments.orderId` (Q-68); amount/currency match (Q-59/Q-71b); idempotent conditional confirmation tx (Q-69). |
| Success | `302` redirect to `PAYMENT_SUCCESS_URL` with status flag |
| Errors | `302` with error flag on failed re-check; `400 ERR_INVALID_SESSION` |
| FR / BR | FR-PAY-02, FR-PAY-12 / BR-PAY-01, BR-PAY-02, BR-PAY-03, BR-PAY-11, BR-PAY-15, BR-ORDER-07, BR-ORDER-10, BR-ORDER-11 |

## API-PAYMENT-03 - `POST /api/payments/webhook`

| Item | Detail |
|---|---|
| Auth | Public (no JWT); `stripe-signature` verified against raw body mounted before JSON parser (BR-PAY-07) |
| Request | Raw Stripe event body |
| Validation | Signature (`400` if invalid); idempotent. `checkout.session.completed` => same handler as callback. `checkout.session.expired` => mark only that attempt `pending->failed`; cancel order/release reservation only if `orders.sessionId == session.id` (Q-68). `charge.refunded` => idempotent DB safety net. |
| Success | `200` |
| Errors | `400 ERR_INVALID_SIGNATURE` |
| FR / BR | FR-PAY-03, FR-PAY-08, FR-PAY-11 / BR-PAY-02, BR-PAY-07, BR-PAY-11, BR-PAY-13, BR-ORDER-07, BR-EXT-01 |

## API-PAYMENT-04 - `GET /api/payments/:id`

| Item | Detail |
|---|---|
| Auth | Owner (buyer/seller of order) or Admin; ownership inside query/filter (BR-SEC-04) |
| Request | `:id` |
| Success | `200 { "transactionId", "amount", "method": "stripe", "status", "gatewayResponse" }` |
| Errors | `403 ERR_ROLE_FORBIDDEN`, `404 ERR_NOT_FOUND` |
| FR / BR | FR-PAY-04, FR-PAY-06 / BR-PAY-04, BR-SEC-04 |

## API-PAYMENT-05 - `GET /api/payments/history`

| Item | Detail |
|---|---|
| Auth | Owner or Admin |
| Request | `?orderId&page&limit` or `?scope=mine|sales|all` |
| Success | `200` paginated attempts with id, amount, method, status, createdAt |
| Errors | `403 ERR_ROLE_FORBIDDEN`, `404 ERR_NOT_FOUND` |
| FR / BR | FR-PAY-06 / BR-DATA-02, BR-SEC-04 |

## API-PAYMENT-06 - `POST /api/payments/:id/refund`

| Item | Detail |
|---|---|
| Auth | Admin |
| Request | `{ "refundRequestId": string }` |
| Validation | Approved `refundRequest`; execute Stripe refund in same request with idempotency key `refund-<paymentId>` (Q-62); only after Stripe refund succeeds update DB: `payments.status=refunded`, `orders.status=refunded`, `paymentStatus=refunded`; listing -> `approved` only if order was still `confirmed` (Q-52). On failure keep request `approved`, set `refundError`, return error. |
| Success | `200 { "paymentStatus": "refunded" }` |
| Errors | `409 ERR_PAY_REFUND_FAILED` (no refund state change; `refundError` stored), `403` |
| FR / BR | FR-PAY-07, FR-PAY-10, FR-ORDER-13, FR-ADMIN-12 / BR-PAY-06, BR-PAY-09, BR-PAY-13, BR-PAY-16 |

## API-PAYMENT-07 - `POST /api/payments/:id/refund/retry`

| Item | Detail |
|---|---|
| Auth | Admin |
| Request | `{ "refundRequestId"?: string }` (required for order refund-request flow; omitted for duplicate-payment/auto-refund payment-row retry where applicable) |
| Validation | Row is in needs-attention scope (BR-PAY-16): payment `refundError != null` (`status='paid'` or `pending` duplicate case) OR order `refundRequest.status='approved'` with `refundRequest.refundError != null`. Re-attempt Stripe refund idempotently with `refund-<paymentId>`. |
| Success | `200 { "status": "refunded" }`; clears `refundError` and completes refund state |
| Errors | `409 ERR_PAY_REFUND_FAILED`, `404 ERR_NOT_FOUND`, `403` |
| FR / BR | FR-ADMIN-12 / BR-PAY-13, BR-PAY-16, BR-EXT-01 |

## Related docs

- [payment-flow.md](payment-flow.md)
- [middleware.md](middleware.md)
- [../database/collections/payments.md](../database/collections/payments.md)