Purpose: Define wishlist endpoints backed by `users.wishlist`.

# Wishlist endpoints

> No wishlist collection: listing ids are embedded in `users.wishlist` (Q-01). Every `count` here is the number of items that API-WISHLIST-01 shows (Q-112).

## API-WISHLIST-01 — `GET /api/wishlist`

| Item | Detail |
|---|---|
| Auth | Bearer + DB user (buyer) |
| Request | `?sort=newest\|oldest\|price_asc\|price_desc&page&limit`; the listing sorts of [listings.md](listings.md), newest by default |
| Success | `200 { "data": [listing cards for ids in users.wishlist], "meta": {...} }`, newest listing first; excludes deleted/banned listings. A `pending` or `rejected` listing is not public, so it is only `{ "_id", "status" }` and the page shows "no longer available" (Q-80) |
| Errors | `401`, `403 ERR_ROLE_FORBIDDEN` (admin) |
| FR · BR | FR-LIST-10, FR-ANALYTICS-08 |

## API-WISHLIST-02 — `POST /api/wishlist/:listingId`

| Item | Detail |
|---|---|
| Auth | Bearer + DB user (buyer) |
| Request | `:listingId` ObjectId |
| Validation | Listing exists and approved; duplicate add is idempotent |
| Success | `200 { "wishlist": [ObjectId...], "count": number }` |
| Errors | `404 ERR_NOT_FOUND`, `401`, `403 ERR_ROLE_FORBIDDEN` (admin) |
| FR · BR | FR-LIST-10 |

## API-WISHLIST-03 — `DELETE /api/wishlist/:listingId`

| Item | Detail |
|---|---|
| Auth | Bearer + DB user (buyer) |
| Request | `:listingId` |
| Success | `200 { "removed": true, "count": number }` |
| Errors | `200` idempotent if absent; `401`, `403 ERR_ROLE_FORBIDDEN` (admin) |
| FR · BR | FR-LIST-10 |

## Related docs

- [listings.md](listings.md)
- [../database/collections/users.md](../database/collections/users.md)
- [analytics.md](analytics.md)
