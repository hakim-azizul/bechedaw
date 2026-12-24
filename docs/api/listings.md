Purpose: Define listing search (Challenge 2) and seller listing CRUD endpoints.

# Listing endpoints

> Conventions: [conventions.md](conventions.md). Admin moderation endpoints `API-LISTING-08`–`11` are defined in [admin.md](admin.md). Enums: [`../domain/state-machines.md`](../domain/state-machines.md).

## Challenge 2 parameter → MongoDB operator map

| Query param | MongoDB filter / operator | Notes |
|---|---|---|
| `q` | `$or: [{ title: { $regex: escape(q), $options: 'i' } }, { description: { $regex: escape(q), $options: 'i' } }]` | Escaped case-insensitive partial match (Q-57, BR-SEARCH-02); no `$text` index |
| `categoryId` | `{ categoryId: ObjectId(value) }` | Invalid id → `422` |
| `minPrice` / `maxPrice` | `{ price: { $gte: min, $lte: max } }` | Numbers, major units |
| `condition` | `{ condition: value }` | Values in state-machines.md; invalid → `422` |
| `location` | `{ location: { $regex: escape(value), $options: 'i' } }` | Escaped "contains" (Q-57) |
| `sort=price_asc` | `.sort({ price: 1 })` | |
| `sort=price_desc` | `.sort({ price: -1 })` | |
| `sort=newest` | `.sort({ createdAt: -1 })` | |
| `sort=oldest` | `.sort({ createdAt: 1 })` | Dashboards only (Q-119) |
| `sort=popular` | `.sort({ views: -1 })` | |
| `page`, `limit` | `.skip((page-1)*limit).limit(limit)` | Applied after filter and sort in MongoDB |
| public guard | `{ status: 'approved', sellerIsBanned: false, deletedAt: null }` | Always merged into public queries |

`escape()` replaces regex metacharacters (`.*+?^${}()|[]\`) with escaped literals before building any regex.

## API-LISTING-01 — `GET /api/listings`

| Item | Detail |
|---|---|
| Auth | Public |
| Request | `q, categoryId, minPrice, maxPrice, condition, location, sort, page, limit` |
| Validation | Params parsed server-side; an invalid value or an unknown parameter → `422`; regex input escaped |
| Success | `200 { "data": [listing cards], "meta": { page, limit, total, totalPages, hasNext } }`. A card has `_id`, `title`, `description`, `images`, `price`, `condition`, `location`, `status`, `rejectionReason` (only set on a seller's own rejected listing), `views`, `isFeatured`, `createdAt`, `category: { _id, name, slug }`, `seller: { _id, name }` and `isReserved`; never who reserved it |
| Errors | `422 ERR_VALIDATION` |
| FR · BR | FR-SEARCH-01, FR-SEARCH-02, FR-SEARCH-03, FR-SEARCH-04, FR-SEARCH-05, FR-SEARCH-06, FR-LIST-01 · BR-SEARCH-01, BR-SEARCH-02 |

## API-LISTING-02 — `GET /api/listings/featured`

| Item | Detail |
|---|---|
| Auth | Public |
| Request | none |
| Success | `200` listing cards as in API-LISTING-01, newest first, at most 8, for `isFeatured=true`, approved, not banned/deleted |
| Errors | `200 []` empty state |
| FR · BR | FR-LIST-06 · BR-LIST-04 |

## API-LISTING-03 - GET /api/listings/:id

| Item | Detail |
|---|---|
| Auth | Public with `optionalAuth` (Q-82a): valid Bearer identifies viewer (DB-resolved); missing/invalid/expired => anonymous (never 401). |
| Request | `:id` (ObjectId) |
| Visibility | `approved` or `sold` (Q-80), not deleted, seller not banned => public. `pending`/`rejected` => visible only to owner or admin with `preview: true`; everyone else 404. Deleted or seller banned => 404, except for an admin, who sees it with `preview: true`. |
| Success | `200` detail with title, description, images, price, condition, category, location, `views`, `seller: { "_id", "name", "trustScore": { "averageRating", "reviewCount" } }`, `preview` when applicable, `isWishlisted` for a logged-in viewer, and `blockedUntil` while the viewer may not order it (Q-107). `trustScore` is computed on read by pipeline 8 of [../database/aggregation-pipelines.md](../database/aggregation-pipelines.md); with no reviews it is `{ "averageRating": null, "reviewCount": 0 }` (Q-92); increments `views` only on successful public view of an `approved` listing and never for owner, admin or a known bot User-Agent (search engines, link previews, headless browsers; the web server passes on its visitor's User-Agent) (no dedup v1; rate-limited) (Q-82b, Q-130). |
| Errors | `404 ERR_NOT_FOUND` for non-visible listing |
| FR / BR | FR-LIST-05, FR-REVIEW-05 / BR-LIST-01, BR-LIST-03, BR-REVIEW-03 |

## API-LISTING-04 — `POST /api/listings`

| Item | Detail |
|---|---|
| Auth | `requireNotBanned`, `requireApprovedSeller` |
| Request | `{ "title", "description", "categoryId", "condition", "price", "location", "images": [url...] }` |
| Validation | All fields required; category exists and active; price from 100 BDT (Q-104); 1 to 5 images, `jpg/png` ≤ 5 MB via `API-UPLOAD-01`, checked as in [uploads.md](uploads.md); `status` forced `pending` |
| Success | `201 { "id", "status": "pending" }`; the listing is then in the admin's pending queue (API-ADMIN-05) |
| Errors | `403 ERR_SELLER_NOT_APPROVED`, `422 ERR_VALIDATION` |
| FR · BR | FR-LIST-02 · BR-LIST-01, BR-LIST-02 |

## API-LISTING-05 — `PATCH /api/listings/:id`

| Item | Detail |
|---|---|
| Auth | Owner seller (approved) |
| Request | Partial listing fields |
| Validation | `buyerId != sellerId` not relevant here; `price` and content frozen while reserved (`409`, Q-101); location can change; `sold` read-only (`409`); editing `approved` title/description/images/category/condition → `pending`; price/location-only edits keep `approved` (Q-47) |
| Success | `200 { "id", "status" }` with resulting status |
| Errors | `409 ERR_PRICE_FROZEN`, `409 ERR_LISTING_RESERVED`, `409 ERR_LISTING_SOLD`, `404 ERR_NOT_FOUND` (non-owner, BR-SEC-04) |
| FR · BR | FR-LIST-03, FR-LIST-12 · BR-LIST-02, BR-LIST-03, BR-LIST-08 |

## API-LISTING-06 — `DELETE /api/listings/:id`

| Item | Detail |
|---|---|
| Auth | Owner seller or Admin |
| Request | `:id` |
| Validation | Blocked while reservation active or order in `pending \| confirmed \| shipped`; soft delete sets `deletedAt` (Q-46) and removes the listing from every `users.wishlist` (Q-112) |
| Success | `200 { "deletedAt": "<ISO>" }`; order snapshots and reviews unchanged |
| Errors | `409 ERR_LISTING_IN_USE`, `409 ERR_LISTING_SOLD` (read-only), `403 ERR_ROLE_FORBIDDEN` (buyer), `404 ERR_NOT_FOUND` (another seller, BR-SEC-04) |
| FR · BR | FR-LIST-04, FR-LIST-11 · BR-LIST-05, BR-LIST-07 |

## API-LISTING-07 — `GET /api/listings/mine`

| Item | Detail |
|---|---|
| Auth | `requireApprovedSeller` |
| Request | `?status=pending\|approved\|rejected\|sold&sort&page&limit`; `sort` as in API-LISTING-01, plus `oldest` |
| Success | `200` paginated listing cards as in API-LISTING-01, newest first |
| Errors | `403` |
| FR · BR | FR-LIST-02 |

## Related docs

- [endpoints-index.md](endpoints-index.md)
- [admin.md](admin.md)
- [uploads.md](uploads.md)
- [../database/indexes.md](../database/indexes.md)
