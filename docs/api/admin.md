Purpose: Define admin-only overview, moderation, order/refund, transaction, and review-management endpoints.

# Admin endpoints

> All require `requireRole(admin)` and DB-authoritative authorization (Q-40). Admin accounts cannot be banned or demoted (Q-48).

## API-ADMIN-01 — RETIRED

Duplicate of API-ANALYTICS-03 ([analytics.md](analytics.md)). Do not implement.

## API-ADMIN-02 — `GET /api/admin/sellers`

| Item | Detail |
|---|---|
| Auth | Admin |
| Request | `?status=pending\|approved\|rejected&sort=newest\|oldest&page&limit` |
| Success | `200` paginated seller accounts with listings/sales summary and Incomplete badge |
| Errors | `403` |
| FR · BR | FR-ADMIN-03 · BR-SELLER-01 |

## API-ADMIN-03 — `GET /api/admin/transactions`

| Item | Detail |
|---|---|
| Auth | Admin |
| Request | `?status&method&from&to&sort&page&limit`; `from` and `to` as in API-ORDER-10; `sort=newest\|oldest\|amount_desc\|amount_asc` ([conventions.md](conventions.md#sorting-dashboard-lists-q-119)) |
| Success | `200` paginated payments, same fields as API-PAYMENT-05; `meta.revenue` is the total of the payments from these days that are `paid` (not refunded), whatever the other filters are |
| Errors | `403` |
| FR · BR | FR-ADMIN-07, FR-PAY-06 · BR-DATA-02 |

## API-ADMIN-04 — `GET /api/admin/refunds/needs-attention`

| Item | Detail |
|---|---|
| Auth | Admin |
| Request | `?page&limit` |
| Success | `200` paginated rows matching BR-PAY-16: `{ "paymentId", "orderId", "amount", "refundError", "refundReason", "source": "auto-refund" \| "duplicate-payment" \| "refund-request", "createdAt" }`. Newest first. The error of an approved request is always saved on its payment too, so the list reads `payments` only. Each row is retried with API-PAYMENT-07. |
| Errors | `403` |
| FR · BR | FR-ADMIN-12 · BR-PAY-13, BR-PAY-16 |

## API-ADMIN-05 — `GET /api/admin/listings`

| Item | Detail |
|---|---|
| Auth | Admin |
| Request | Same search, filter, sort and paging parameters as API-LISTING-01 (`sort` also takes `oldest`), plus `status`, `sellerId`, `isFeatured` |
| Validation | Same parsing and escaping as API-LISTING-01 ([listings.md](listings.md)); the public guard is **not** applied |
| Success | `200` paginated listing cards (API-LISTING-01) in any status, deleted ones excluded |
| Errors | `403`, `422 ERR_VALIDATION` |
| FR · BR | FR-ADMIN-04, FR-ADMIN-03 · BR-SEARCH-01, BR-SEARCH-02 |

## API-LISTING-08 — `POST /api/listings/:id/approve`

| Item | Detail |
|---|---|
| Auth | Admin |
| Request | none |
| Success | `200 { "status": "approved", "rejectionReason": null }` + `listing_approved` notification, in one transaction |
| Errors | `409 ERR_INVALID_STATUS`, `403`, `404` |
| FR · BR | FR-LIST-08, FR-ADMIN-04 · BR-LIST-01 |

## API-LISTING-09 — `POST /api/listings/:id/reject`

| Item | Detail |
|---|---|
| Auth | Admin |
| Request | `{ "reason": string }` |
| Success | `200 { "status": "rejected", "rejectionReason" }` + `listing_rejected` notification, in one transaction |
| Errors | `409 ERR_INVALID_STATUS`, `403`, `404`, `422` (no reason) |
| FR · BR | FR-LIST-08, FR-LIST-12 · BR-LIST-01, BR-LIST-08 |

## API-LISTING-10 — `POST /api/listings/:id/feature`

| Item | Detail |
|---|---|
| Auth | Admin |
| Request | `{ "isFeatured": boolean }` |
| Success | `200 { "isFeatured" }` — admin-only (Q-25) |
| Errors | `403`, `404`, `422` |
| FR · BR | FR-LIST-06 · BR-LIST-04 |

## API-LISTING-11 — `POST /api/listings/:id/remove`

| Item | Detail |
|---|---|
| Auth | Admin |
| Request | `{ "reason": string }` |
| Validation | `approved → rejected`; soft retain; cancel pending orders, expire sessions, release reservation, mark pending payment failed (Q-51/Q-71c) |
| Success | `200 { "status": "rejected", "rejectionReason", "cancelledOrders": number }` + `listing_rejected` notification to the seller and `order_status` to the buyer of a cancelled order. The listing is removed even when Stripe fails; then the order is not counted, and a payment for it is refunded (BR-ORDER-07) |
| Errors | `409 ERR_INVALID_STATUS`, `403`, `404`, `422` (no reason) |
| FR · BR | FR-ADMIN-11, FR-LIST-08, FR-LIST-11 · BR-LIST-05, BR-LIST-07, BR-LIST-09, BR-ORDER-07 |

## API-ORDER-10 — `GET /api/orders`

| Item | Detail |
|---|---|
| Auth | Admin |
| Request | `?status&paymentStatus&refundStatus&from&to&sellerId&buyerId&q=<orderId\|user>&sort=newest\|oldest\|amount_desc\|amount_asc&page&limit` |
| Validation | `refundStatus` is only `pending`: the open refund requests (Q-113); `from` and `to` are days (`YYYY-MM-DD`, both included) in Bangladesh time; `q` is a full order id, or a part of the name or email of the buyer or seller |
| Success | `200` paginated all-platform orders, same fields as API-ORDER-02 |
| Errors | `403` |
| FR · BR | FR-ADMIN-06, FR-ORDER-03 |

## API-ORDER-11 — `POST /api/orders/:id/refund-decision`

| Item | Detail |
|---|---|
| Auth | Admin |
| Request | `{ "decision": "approved" \| "rejected", "adminNote": string }` |
| Validation | `adminNote` 1–300 characters, shown to the buyer. `refundRequest.status=pending`; sets `decidedBy`, `decidedAt`; `order_status` notification (Q-58); freeze guard (Q-53). **Approve also executes the Stripe refund in the same request** (Q-61) using the rule in [payment-flow.md](payment-flow.md) section 6. |
| Success | `200 { "refundRequest": { "status", "decidedBy", "decidedAt", "adminNote" }, "paymentStatus" }` |
| Errors | `409 ERR_REFUND_DECIDED`; `409 ERR_PAY_REFUND_FAILED` (request stays `approved` with `refundError`; retry with API-PAYMENT-07); `404 ERR_NOT_FOUND` (no such order, or no request on it); `403` |
| FR · BR | FR-ORDER-08, FR-ORDER-13, FR-PAY-07, FR-PAY-10, FR-NOTIF-08 · BR-PAY-06, BR-PAY-09, BR-PAY-13, BR-ORDER-08 |

## API-REVIEW-04 — `GET /api/reviews`

| Item | Detail |
|---|---|
| Auth | Admin |
| Request | `?q&rating&sort=newest\|oldest\|rating_desc\|rating_asc&page&limit` |
| Validation | `q` is a part of the comment, or of the name or email of the buyer or seller |
| Success | `200` paginated all reviews that are not removed, same fields as API-REVIEW-02 |
| Errors | `403` |
| FR · BR | FR-ADMIN-08 |

## API-REVIEW-05 — `DELETE /api/reviews/:id`

| Item | Detail |
|---|---|
| Auth | Admin |
| Request | `:id`; confirmation dialog on client |
| Success | `200 { "removed": true }`; soft delete (Q-111); trust score recomputed on next read |
| Errors | `404` (also when already removed), `403` |
| FR · BR | FR-ADMIN-08, FR-REVIEW-04 · BR-REVIEW-03 |

## Related docs

- [endpoints-index.md](endpoints-index.md)
- [users.md](users.md)
- [payment-flow.md](payment-flow.md)
