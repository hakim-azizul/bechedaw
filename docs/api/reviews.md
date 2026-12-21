Purpose: Define review submission, listing, trust-score, and testimonial endpoints.

# Review endpoints

> Admin review endpoints `API-REVIEW-04/05` are in [admin.md](admin.md).

## API-REVIEW-01 — `POST /api/reviews`

| Item | Detail |
|---|---|
| Auth | Bearer + DB user, buyer owner of order (User or Seller-as-buyer) |
| Request | `{ "orderId", "rating": 1-5, "comment" }` |
| Validation | `order.buyerId == caller`, `order.status=delivered`, unique `orderId`; no duplicate (`409`); `rating` is a whole number; `comment` 1–500 characters. The seller and the listing come from the order |
| Success | `201 { "id", "rating", "comment" }` |
| Errors | `404 ERR_NOT_FOUND` (non-owner, BR-SEC-04), `409 ERR_INVALID_STATUS` (not delivered), `409 ERR_REVIEW_EXISTS` (also when an admin removed the first review, Q-111), `403 ERR_ROLE_FORBIDDEN` (admin), `422 ERR_VALIDATION` |
| FR · BR | FR-REVIEW-01, FR-REVIEW-02 · BR-REVIEW-01, BR-REVIEW-02 |

## API-REVIEW-02 — `GET /api/reviews/mine`

| Item | Detail |
|---|---|
| Auth | Bearer + DB user |
| Request | `?sort=newest\|oldest\|rating_desc\|rating_asc&page&limit` ([conventions.md](conventions.md#sorting-dashboard-lists-q-119)) |
| Success | `200` paginated reviews where `reviewerId` = caller, newest first: `_id`, `orderId`, `listingId`, `title` (order snapshot), `rating`, `comment`, `createdAt`, `reviewer` and `seller` (`_id`, `name`) |
| Errors | `401`, `403 ERR_ROLE_FORBIDDEN` (admin) |
| FR · BR | FR-REVIEW-03 |

## API-REVIEW-03 — `GET /api/reviews/seller/:sellerId`

| Item | Detail |
|---|---|
| Auth | Public |
| Request | `:sellerId`, `?page&limit` |
| Success | `200 { "reviews": [...], "trustScore": { "averageRating": 4.6, "reviewCount": 12 } }` computed by aggregation, not stored (Q-09); `averageRating` is `null` without reviews. Each review has only `rating`, `comment`, `createdAt` and the reviewer's `name`; page details in `meta` |
| Errors | `404` (no such seller) |
| FR · BR | FR-REVIEW-05 · BR-REVIEW-03 |

## API-REVIEW-06 — `GET /api/reviews/testimonials`

| Item | Detail |
|---|---|
| Auth | Public |
| Request | none; max 6, newest first |
| Success | `200 [ { "comment", "rating", "name" } ]` from reviews with `rating >= 4`; `200 []` hides section (Q-20) |
| Errors | — |
| FR · BR | FR-REVIEW-06 · BR-REVIEW-04 |

## Related docs

- [endpoints-index.md](endpoints-index.md)
- [analytics.md](analytics.md)
- [../database/aggregation-pipelines.md](../database/aggregation-pipelines.md)
