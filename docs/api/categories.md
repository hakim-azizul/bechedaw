Purpose: Define category read and admin CRUD endpoints.

# Category endpoints

> Conventions: [conventions.md](conventions.md).

## API-CATEGORY-01 — `GET /api/categories`

| Item | Detail |
|---|---|
| Auth | Public |
| Request | `?activeOnly=true` (default true) |
| Success | `200 [{ "_id", "name", "slug", "description", "image", "isActive", "createdAt" }]`, sorted by name — drives Popular Categories cards. The other endpoints return the same shape |
| Errors | — |
| FR · BR | FR-LIST-09, FR-LIST-07 |

## API-CATEGORY-02 - `GET /api/categories/:slug`

| Item | Detail |
|---|---|
| Auth | Public |
| Request | `:slug` (unique category slug, Q-79) |
| Success | `200` category detail (resolved by slug); an inactive category is a `404` |
| Errors | `404 ERR_NOT_FOUND` |
| FR · BR | FR-LIST-09 |

## API-CATEGORY-03 — `POST /api/categories`

| Item | Detail |
|---|---|
| Auth | Admin |
| Request | `{ "name", "description?", "image?", "isActive?" }` |
| Validation | `name` unique, ignoring upper and lower case (`409`); image checked as in [uploads.md](uploads.md) |
| Success | `201` created category |
| Errors | `409 ERR_CATEGORY_EXISTS`, `422` |
| FR · BR | FR-LIST-07, FR-ADMIN-05 |

## API-CATEGORY-04 — `PATCH /api/categories/:id`

| Item | Detail |
|---|---|
| Auth | Admin |
| Request | Partial `{ "name?", "description?", "image?", "isActive?" }` |
| Validation | As above; the slug does not change when the name changes, so links keep working |
| Success | `200` updated category |
| Errors | `404`, `409 ERR_CATEGORY_EXISTS` |
| FR · BR | FR-LIST-07, FR-ADMIN-05 |

## API-CATEGORY-05 — `DELETE /api/categories/:id`

| Item | Detail |
|---|---|
| Auth | Admin |
| Request | `:id` |
| Validation | Blocked when listings reference `categoryId` (BR-LIST-06) |
| Success | `200 { "deleted": true }` |
| Errors | `409 ERR_CATEGORY_HAS_LISTINGS`, `404` |
| FR · BR | FR-LIST-07, FR-ADMIN-05 · BR-LIST-06 |

## Related docs

- [endpoints-index.md](endpoints-index.md)
- [listings.md](listings.md)
- [../database/collections/categories.md](../database/collections/categories.md)
