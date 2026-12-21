Purpose: Define dashboard statistics endpoints backed by MongoDB aggregation pipelines.

# Analytics endpoints

> Pipelines: [`../database/aggregation-pipelines.md`](../database/aggregation-pipelines.md). All statistics computed on the backend (Challenge 4); "active" = `approved` (Q-04); a listing `total` also contains rejected listings. Trends are `[{ "month": "YYYY-MM", "<value>": number }]`, oldest first, with `0` for a month without data.

## API-ANALYTICS-01 — `GET /api/analytics/user/overview`

| Item | Detail |
|---|---|
| Auth | Buyer (User or Seller-as-buyer) |
| Request | none |
| Success | `200 { "totalOrders", "amountSpent", "wishlistCount", "recentOrders": [...], "recentReviews": [...] }` — recent = latest 5 (Q-23); `wishlistCount` as in API-USER-01 (Q-112) |
| Errors | `401` |
| FR · BR | FR-ANALYTICS-08 · BR-LIST-01 |

## API-ANALYTICS-02 — `GET /api/analytics/seller/overview`

| Item | Detail |
|---|---|
| Auth | `requireApprovedSeller` |
| Request | none |
| Success | `200 { "totalListings": { total, active, pending, sold }, "totalOrdersReceived", "totalSalesRevenue", "pendingShipments", "recentOrders" }` |
| Errors | `403` |
| FR · BR | FR-ANALYTICS-01, FR-ANALYTICS-02, FR-SELLER-06 · BR-LIST-01 |

## API-ANALYTICS-03 — `GET /api/analytics/admin/overview`

| Item | Detail |
|---|---|
| Auth | Admin |
| Request | none |
| Success | `200 { "totalUsers", "totalSellers": { total, pending, approved }, "totalListings": { total, active, pending, sold }, "totalOrders", "totalRevenue", "monthlyListingTrend", "monthlyOrderTrend", "monthlyRevenueTrend" }`; trend values are named `listings`, `orders` and `revenue` |
| Errors | `403` |
| FR · BR | FR-ANALYTICS-02, FR-ANALYTICS-03, FR-ANALYTICS-05, FR-ANALYTICS-06, FR-ADMIN-09 |

## API-ANALYTICS-04 — `GET /api/analytics/seller/revenue-trends`

| Item | Detail |
|---|---|
| Auth | `requireApprovedSeller` |
| Request | `?months=12` (1 to 12, default 12) |
| Success | `200 [{ "month": "YYYY-MM", "revenue": number }]` |
| Errors | `403`; `422` for another number of months |
| FR · BR | FR-ANALYTICS-02 |

## API-ANALYTICS-05 — RETIRED

Included in API-ANALYTICS-03 as `monthlyOrderTrend` (Q-92). Do not implement.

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
| Success | `200 { "pendingCount", "byStatus": [{ "status", "count" }], "approvalTrend": [{ "month", "approvals" }] }` |
| Errors | `403` |
| FR · BR | FR-ANALYTICS-07 |

## API-ANALYTICS-08 — RETIRED

The trust score is returned by API-LISTING-03 and API-REVIEW-03 (Q-92). Do not implement.

## API-ANALYTICS-09 — RETIRED

Duplicate of API-REVIEW-06 ([reviews.md](reviews.md)). Do not implement.

## Related docs

- [endpoints-index.md](endpoints-index.md)
- [../database/aggregation-pipelines.md](../database/aggregation-pipelines.md)
- [../product/dashboards-spec.md](../product/dashboards-spec.md)
