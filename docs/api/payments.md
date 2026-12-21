Purpose: Define payment retry, callback, webhook, history, detail, refund execution, and refund-retry endpoints.

# Payment endpoints

> Primary flow: [payment-flow.md](payment-flow.md). Callback and webhook are public but verified server-side. Enums/fields source of truth: [../domain/state-machines.md](../domain/state-machines.md), [../database/collections/payments.md](../database/collections/payments.md).

## API-PAYMENT-01 - `POST /api/payments/retry`

| Item | Detail |
|---|---|
| Auth | Bearer + DB user, `requireNotBanned`, buyer owner of order |
| Request | `{ "orderId" }` |
| Validation | Order `pending` with no paid record. Create the new session first, write the DB, only then expire the old session (Q-72; steps in [payment-flow.md](payment-flow.md) section 4). The reservation keeps its deadline (Q-109). |
| Success | `200 { "checkoutUrl", "expiresAt" }`; `orders.paymentStatus` unchanged (Q-55); `orders.sessionId` updated to new current session |
| Errors | `409 ERR_ORDER_PAID`, `409 ERR_INVALID_STATUS` (cancelled or refunded, also because the time was up), `409 ERR_ORDER_NOT_PURCHASABLE` (a second request at the same moment), `404 ERR_NOT_FOUND` (not the buyer's order), `403 ERR_ACCOUNT_BANNED`, `422 ERR_VALIDATION`, `429 ERR_RATE_LIMIT`, `429 ERR_CHECKOUT_BLOCKED`, `503 ERR_PAY_UNAVAILABLE` |
| FR / BR | FR-PAY-14, FR-PAY-13, FR-PAY-09, FR-PAY-05 / BR-ORDER-09, BR-ORDER-10, BR-ORDER-14, BR-EXT-01 |

## API-PAYMENT-02 - `GET /api/payments/callback`

| Item | Detail |
|---|---|
| Auth | Public (no JWT); Stripe `session_id` verified via Stripe API server-side |
| Request | `?session_id=...` |
| Validation | Retrieve session; require `payment_status='paid'`; locate attempt by `payments.transactionId == session.id` then order by `payments.orderId` (Q-68); amount/currency match (Q-59/Q-71b); idempotent conditional confirmation tx (Q-69). |
| Success | `302` redirect to `PAYMENT_SUCCESS_URL` with status flag |
| Errors | `302` with `status=refunded` on failed re-check; `400 ERR_INVALID_SESSION` for an unknown session or one of another server (Q-106) |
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

## API-PAYMENT-04 - RETIRED

Not used by any page (Q-92). Payment data comes from API-PAYMENT-05 and API-ADMIN-03. Do not implement.

## API-PAYMENT-05 - `GET /api/payments/history`

| Item | Detail |
|---|---|
| Auth | Owner or Admin |
| Request | `?scope=mine\|sales\|all&orderId&sort=newest\|oldest\|amount_desc\|amount_asc&page&limit`, all optional. `mine`: what the user bought; `sales`: what an approved seller sold (only orders that were paid, BR-ORDER-15); `all`: admins only. Without `scope`: every order the user may open |
| Success | `200` paginated attempts, newest first: `_id`, `orderId`, `transactionId`, `title`, `buyer` and `seller` (`_id`, `name`), `amount`, `method`, `status`, `createdAt` |
| Errors | `403 ERR_ROLE_FORBIDDEN`, `403 ERR_SELLER_NOT_APPROVED`, `404 ERR_NOT_FOUND` (`orderId` is not one of these orders) |
| FR / BR | FR-PAY-06 / BR-DATA-02, BR-SEC-04 |

## API-PAYMENT-06 - RETIRED

Merged: the refund runs inside API-ORDER-11 ([admin.md](admin.md)); failures are retried with API-PAYMENT-07. Do not implement.

## API-PAYMENT-07 - `POST /api/payments/:id/refund/retry`

| Item | Detail |
|---|---|
| Auth | Admin |
| Request | none. `:id` identifies the payment, and through it the order's single refund request if there is one. |
| Validation | Row is in needs-attention scope (BR-PAY-16): payment `refundError != null` (`status='paid'` or `pending` duplicate case) OR order `refundRequest.status='approved'` with `refundRequest.refundError != null`. Re-attempt Stripe refund idempotently with `refund-<paymentId>-<attemptN>`. |
| Success | `200 { "status": "refunded" }`; clears `refundError` and completes refund state |
| Errors | `409 ERR_PAY_REFUND_FAILED`, `404 ERR_NOT_FOUND`, `403` |
| FR / BR | FR-ADMIN-12 / BR-PAY-13, BR-PAY-16, BR-EXT-01 |

## Related docs

- [payment-flow.md](payment-flow.md)
- [middleware.md](middleware.md)
- [../database/collections/payments.md](../database/collections/payments.md)
