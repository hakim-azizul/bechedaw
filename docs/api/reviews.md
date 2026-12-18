Purpose: Define review submission, listing, trust-score, and testimonial endpoints.

# Review endpoints

> Admin review endpoints `API-REVIEW-04/05` are in [admin.md](admin.md).

## API-REVIEW-01 — `POST /api/reviews`

| Item | Detail |
|---|---|
| Auth | Bearer + DB user, buyer owner of order |
| Request | `{ "orderId", "rating": 1-5, "comment" }` |
| Validation | `order.buyerId == caller`, `order.status=delivered`, unique `orderId`; no duplicate (`409`) |
| Success | `201 { "id", "rating", "comment" }` |
| Errors | `404 ERR_NOT_FOUND` (non-owner, BR-SEC-04), `409 ERR_REVIEW_EXISTS`, `422 ERR_VALIDATION` |
| FR · BR | FR-REVIEW-01, FR-REVIEW-02 · BR-REVIEW-01, BR-REVIEW-02 |

## API-REVIEW-02 — `GET /api/reviews/mine`

| Item | Detail |
|---|---|
| Auth | Bearer + DB user |
| Request | `?page&limit` |
| Success | `200` paginated reviews where `reviewerId` = caller |
| Errors | `401` |
| FR · BR | FR-REVIEW-03 |

## API-REVIEW-03 — `GET /api/reviews/seller/:sellerId`

| Item | Detail |
|---|---|
| Auth | Public |
| Request | `:sellerId`, `?page&limit` |
| Success | `200 { "reviews": [...], "trustScore": { "averageRating": 4.6, "reviewCount": 12 } }` computed by aggregation, not stored (Q-09) |
| Errors | `404` |
| FR · BR | FR-REVIEW-05 · BR-REVIEW-03 |

## API-REVIEW-06 — `GET /api/reviews/testimonials`

| Item | Detail |
|---|---|
| Auth | Public |
| Request | none; optional alias of `API-ANALYTICS-09` |
| Success | `200 [ { "comment", "rating", "name" } ]` from reviews with `rating >= 4`; `200 []` hides section (Q-20) |
| Errors | — |
| FR · BR | FR-REVIEW-06 · BR-REVIEW-04 |

## Related docs

- [endpoints-index.md](endpoints-index.md)
- [analytics.md](analytics.md)
- [../database/aggregation-pipelines.md](../database/aggregation-pipelines.md)
