Purpose: Define checkout, order listing, fulfillment, cancellation, refund requests, and receipt endpoints.

# Order endpoints

> Flow details: [payment-flow.md](payment-flow.md). Admin order endpoints `API-ORDER-10/11` are in [admin.md](admin.md). Fields/enums source of truth: [../database/collections/orders.md](../database/collections/orders.md), [../domain/state-machines.md](../domain/state-machines.md).

## API-ORDER-01 - `POST /api/orders/checkout`

| Item | Detail |
|---|---|
| Auth | Bearer + DB user, `requireNotBanned`; buyer (User or Seller-as-buyer) |
| Request | `{ "listingId", "shippingAddress", "buyerContact": { "name", "phone" } }` |
| Validation | Own-listing guard (`buyerId != sellerId`), listing approved/not banned/not deleted, buyer not banned, atomic reservation filter, one pending order per listing (Q-63). If buyer already has a non-stale pending order for listing and current session is still open return `200` with same `checkoutUrl`; otherwise use retry flow; never create a second order (Q-75). No client price (Q-45/Q-06). |
| Success | `201 { "orderId", "checkoutUrl", "expiresAt" }` (or `200` when reusing existing open session); order `pending`/`unpaid`, snapshot; session created with `client_reference_id=orderId`; then ONE DB write inserts payment row and sets `orders.sessionId` (Q-72). `cancel_url` -> frontend payment-cancel page, which calls API-ORDER-12. |
| Errors | `409 ERR_ORDER_NOT_PURCHASABLE`, `409 ERR_ORDER_PAID` (this buyer already paid), `409 ERR_OWN_LISTING`, `409 ERR_LISTING_RESERVED`, `409 ERR_LISTING_UNAVAILABLE`, `422 ERR_VALIDATION`, `429 ERR_RATE_LIMIT`, `429 ERR_CHECKOUT_BLOCKED` (BR-ORDER-16), `503 ERR_PAY_UNAVAILABLE` (Stripe could not open or close a session) |
| FR / BR | FR-ORDER-01, FR-ORDER-02, FR-ORDER-10, FR-ORDER-15, FR-PAY-01 / BR-ORDER-01, BR-ORDER-03, BR-ORDER-06, BR-ORDER-09, BR-ORDER-12, BR-PAY-14, BR-EXT-01 |

## API-ORDER-02 - `GET /api/orders/mine`

| Item | Detail |
|---|---|
| Auth | Bearer + DB user (buyer view, including Seller-as-buyer) |
| Request | `?status&sort=newest\|oldest\|amount_desc\|amount_asc&page&limit` ([conventions.md](conventions.md#sorting-dashboard-lists-q-119)) |
| Success | `200` paginated orders where `buyerId` = caller with id, listing title (snapshot), amount, payment status, order status, buyer and seller name, and `isReviewed`; newest first. Lists never contain the timeline or the Stripe session id |
| Errors | `401` |
| FR / BR | FR-ORDER-03 / BR-AUTH-06 |

## API-ORDER-03 - `GET /api/orders/:id`

| Item | Detail |
|---|---|
| Auth | Owner (`buyerId`/`sellerId`) or Admin (ownership in query/filter). A seller can only open orders that API-ORDER-08 lists |
| Request | `:id` |
| Success | `200` the order with `snapshot`, `timeline`, `buyer` and `seller` (`_id`, `name`; admins also get `email`) and `isListingVisible` (whether the listing page can be linked) and `isReviewed` (whether the buyer already reviewed it, also when that review was removed); never the Stripe session id. Triggers lazy stale cancel (Q-39) before returning; if Stripe cannot be reached the order is returned unchanged |
| Errors | `404 ERR_NOT_FOUND` (non-owner, BR-SEC-04) |
| FR / BR | FR-ORDER-04, FR-ORDER-11 / BR-ORDER-05, BR-ORDER-07, BR-ORDER-13, BR-ORDER-14 |

## API-ORDER-04 - `POST /api/orders/:id/cancel`

| Item | Detail |
|---|---|
| Auth | Buyer owner |
| Request | none; client confirmation dialog required |
| Validation | No paid payment; retrieve session status first - if already complete run confirmation handler instead of cancelling (Q-65). Otherwise expire Stripe session, release reservation, mark pending payment row `failed` (Q-71c), timeline entry. |
| Success | `200 { "status": "cancelled" }` |
| Errors | `409 ERR_ORDER_PAID`, `409 ERR_INVALID_STATUS` (already cancelled or refunded), `503 ERR_PAY_UNAVAILABLE`, `403 ERR_ROLE_FORBIDDEN`, `404 ERR_NOT_FOUND` |
| FR / BR | FR-ORDER-07, FR-PAY-11 / BR-ORDER-04, BR-ORDER-07, BR-ORDER-13, BR-ORDER-14, BR-EXT-01 |

## API-ORDER-05 - `POST /api/orders/:id/mark-shipped`

| Item | Detail |
|---|---|
| Auth | Seller owner of the listing |
| Request | none |
| Validation | `status=confirmed`; notifies the buyer (`order_status`); refund request `pending` OR `approved` but not executed => `409` (Q-53) |
| Success | `200 { "status": "shipped" }`; timeline entry with `byRole=seller` |
| Errors | `409 ERR_REFUND_PENDING`, `409 ERR_INVALID_STATUS`, `403 ERR_ROLE_FORBIDDEN`, `404 ERR_NOT_FOUND` |
| FR / BR | FR-ORDER-05, FR-ORDER-14 / BR-ORDER-05, BR-ORDER-08 |

## API-ORDER-06 - `POST /api/orders/:id/mark-delivered`

| Item | Detail |
|---|---|
| Auth | Buyer owner or Seller owner |
| Request | none |
| Validation | `status=shipped`; refund request `pending` OR `approved` but not executed => `409` (Q-53); sets `deliveredBy`, `deliveredAt` (Q-16); notifies the other side (`order_status`) |
| Success | `200 { "status": "delivered", "deliveredBy", "deliveredAt" }` |
| Errors | `409 ERR_REFUND_PENDING`, `409 ERR_INVALID_STATUS`, `403 ERR_ROLE_FORBIDDEN`, `404 ERR_NOT_FOUND` |
| FR / BR | FR-ORDER-06, FR-ORDER-14 / BR-ORDER-05, BR-ORDER-08 |

## API-ORDER-07 - `POST /api/orders/:id/refund-request`

| Item | Detail |
|---|---|
| Auth | Buyer owner |
| Request | `{ "reason": string }` |
| Validation | `reason` 1-500 characters. Paid order; no existing request; before `delivered` or `deliveredBy=seller` within 3 days. An order that is not paid or is cancelled answers `ERR_REFUND_WINDOW_CLOSED` |
| Success | `201 { "refundRequest": { "status": "pending", ... } }` |
| Errors | `409 ERR_REFUND_EXISTS`, `409 ERR_REFUND_WINDOW_CLOSED`, `403 ERR_ROLE_FORBIDDEN`, `404 ERR_NOT_FOUND` |
| FR / BR | FR-ORDER-08, FR-ORDER-12 / BR-PAY-06, BR-ORDER-08 |

## API-ORDER-08 - `GET /api/orders/sales`

| Item | Detail |
|---|---|
| Auth | `requireApprovedSeller` |
| Request | `?status&sort=newest\|oldest\|amount_desc\|amount_asc&page&limit` ([conventions.md](conventions.md#sorting-dashboard-lists-q-119)) |
| Success | `200` paginated orders where `sellerId` = caller, excluding every order that was never paid: `pending` ones (Q-71g, BR-ORDER-15) and those cancelled without a payment, so the contact of someone who did not pay stays private; buyer contact visible only here |
| Errors | `403 ERR_SELLER_NOT_APPROVED` |
| FR / BR | FR-ORDER-03, FR-ANALYTICS-01 / BR-AUTH-06, BR-ORDER-15 |

## API-ORDER-09 - `GET /api/orders/:id/receipt`

| Item | Detail |
|---|---|
| Auth | Buyer owner or Admin |
| Request | `:id`; `paymentStatus=paid` required |
| Success | `200 { "orderId", "transactionId", "method", "amount", "currency", "paidAt", "title", "sellerName", "buyerContact", "shippingAddress" }` (PDF variant optional OPT-03) |
| Errors | `409 ERR_NOT_PAID` (also after a refund), `404 ERR_NOT_FOUND` (also for the seller) |
| FR / BR | FR-ORDER-09 / BR-DATA-02, BR-SEC-04 |

## API-ORDER-12 - `POST /api/orders/:id/leave-payment`

| Item | Detail |
|---|---|
| Auth | Buyer owner |
| Request | none; called by the payment cancel page |
| Validation | Changes something only for a `pending` order whose buyer is on Stripe's page, so a repeated call is harmless. Steps and limit: [payment-flow.md](payment-flow.md), section 5 (Q-107) |
| Success | `200` the order as in API-ORDER-03, plus `blockedUntil` (`null` unless this buyer may not order the listing for now) |
| Errors | `404 ERR_NOT_FOUND` (not the buyer's order), `403 ERR_ROLE_FORBIDDEN` |
| FR / BR | FR-ORDER-02, FR-ORDER-11 / BR-ORDER-16, BR-ORDER-13 |

## Related docs

- [payment-flow.md](payment-flow.md)
- [admin.md](admin.md)
- [../database/collections/orders.md](../database/collections/orders.md)
