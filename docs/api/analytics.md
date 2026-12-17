Purpose: Define dashboard statistics endpoints backed by MongoDB aggregation pipelines.

# Analytics endpoints

> Pipelines: [`../database/aggregation-pipelines.md`](../database/aggregation-pipelines.md). All statistics computed on the backend (Challenge 4); "active" = `approved` (Q-04).

## API-ANALYTICS-01 — `GET /api/analytics/user/overview`

| Item | Detail |
|---|---|
| Auth | Buyer (User or Seller-as-buyer) |
| Request | none |
| Success | `200 { "totalOrders", "amountSpent", "wishlistCount", "recentOrders": [...], "recentReviews": [...] }` — recent = latest 5 (Q-23) |
| Errors | `401` |
| FR · BR | FR-ANALYTICS-08 · BR-LIST-01 |

## API-ANALYTICS-02 — `GET /api/analytics/seller/overview`

| Item | Detail |
|---|---|
| Auth | `requireApprovedSeller` |
| Request | none |
| Success | `200 { "totalListings": { active, pending, sold }, "totalOrdersReceived", "totalSalesRevenue", "pendingShipments", "recentOrders" }` |
| Errors | `403` |
| FR · BR | FR-ANALYTICS-01, FR-ANALYTICS-02, FR-SELLER-06 · BR-LIST-01 |

## API-ANALYTICS-03 — `GET /api/analytics/admin/overview`

| Item | Detail |
|---|---|
| Auth | Admin |
| Request | none |
| Success | `200 { "totalUsers", "totalSellers", "totalListings", "totalOrders", "totalRevenue", "monthlyListingTrend", "monthlyOrderTrend" }` |
| Errors | `403` |
| FR · BR | FR-ANALYTICS-06, FR-ADMIN-09 |

## API-ANALYTICS-04 — `GET /api/analytics/seller/revenue-trends`

| Item | Detail |
|---|---|
| Auth | Seller |
| Request | `?months=12` |
| Success | `200 [{ "month": "YYYY-MM", "revenue": number }]` |
| Errors | `403` |
| FR · BR | FR-ANALYTICS-02 |

## API-ANALYTICS-05 — `GET /api/analytics/admin/order-trends`

| Item | Detail |
|---|---|
| Auth | Admin |
| Request | `?months=12` |
| Success | `200 [{ "month", "orders" }]` |
| Errors | `403` |
| FR · BR | FR-ANALYTICS-05 |

## API-ANALYTICS-06 — `GET /api/analytics/admin/categories`

| Item | Detail |
|---|---|
| Auth | Admin |
| Request | none |
| Success | `200 [{ "name", "listingCount" }]` sorted descending (`$lookup` categories) |
| Errors | `403` |
| FR · BR | FR-ANALYTICS-04 |

## API-ANALYTICS-07 — `GET /api/analytics/admin/applications`

| Item | Detail |
|---|---|
| Auth | Admin |
| Request | none |
| Success | `200 { "pendingCount", "byStatus": [...], "approvalTrend": [...] }` |
| Errors | `403` |
| FR · BR | FR-ANALYTICS-07 |

## API-ANALYTICS-08 — `GET /api/analytics/sellers/:id/trust-score`

| Item | Detail |
|---|---|
| Auth | Any authenticated user |
| Request | `:sellerId` |
| Success | `200 { "averageRating": 4.6, "reviewCount": 12 }` computed via `$avg`/`$round`, not stored (Q-09) |
| Errors | `404` |
| FR · BR | FR-REVIEW-05 · BR-REVIEW-03 |

## API-ANALYTICS-09 — `GET /api/analytics/testimonials`

| Item | Detail |
|---|---|
| Auth | Public |
| Request | none |
| Success | `200 [ { "comment", "rating", "name" } ]` from `rating >= 4`, max 6, newest first; empty hides section (Q-20) |
| Errors | — |
| FR · BR | FR-REVIEW-06, FR-ANALYTICS-09 · BR-REVIEW-04 |

## Related docs

- [endpoints-index.md](endpoints-index.md)
- [../database/aggregation-pipelines.md](../database/aggregation-pipelines.md)
- [../product/dashboards-spec.md](../product/dashboards-spec.md)
