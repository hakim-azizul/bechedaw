Purpose: Define user profile, admin user management, ban/unban, and promotion endpoints.

# User endpoints

> Conventions: [conventions.md](conventions.md). Admin-only user listings in [admin.md](admin.md).

## API-USER-01 — `GET /api/users/me`

| Item | Detail |
|---|---|
| Auth | Bearer + DB user |
| Request | none |
| Success | `200 { "_id", "name", "email", "profileImage", "phone", "address", "role", "sellerStatus", "businessName", "businessDescription", "wishlistCount" }`; `wishlistCount` is the number of items that API-WISHLIST-01 shows (Q-112) — never returns password hash or `buyerContact` |
| Errors | `401` |
| FR · BR | FR-AUTH-09, FR-AUTH-11 · BR-DATA-01 |

## API-USER-02 — `PATCH /api/users/me`

| Item | Detail |
|---|---|
| Auth | Bearer + DB user |
| Request | `{ "name?", "profileImage?", "phone?", "address?", "businessName?", "businessDescription?" }` |
| Validation | Fields optional; an empty `phone`, `address` or `businessDescription` clears it; `profileImage` is checked as in [uploads.md](uploads.md); business fields only for sellers; any other field, such as `role`/`sellerStatus`/`isBanned`, is rejected (`422`) |
| Success | `200` updated profile |
| Errors | `422 ERR_VALIDATION`, `422 ERR_UPLOAD_SIZE`, `403 ERR_ROLE_FORBIDDEN` (business fields by a non-seller), `401` |
| FR · BR | FR-AUTH-01, FR-AUTH-11 · BR-AUTH-03 |

## API-USER-03 — `GET /api/users`

| Item | Detail |
|---|---|
| Auth | Bearer + DB user, `requireRole(admin)` |
| Request | `?q=<name\|email>&sort=newest\|oldest\|name&page&limit` — escaped case-insensitive contains regex; sort as in [conventions.md](conventions.md#sorting-dashboard-lists-q-119) |
| Success | `200` paginated `role=user` accounts, newest first (sellers: API-ADMIN-02): `{ "_id", "name", "email", "profileImage", "phone", "address", "role", "sellerStatus", "isBanned", "banReason", "bannedAt", "createdAt" }` |
| Errors | `403 ERR_ROLE_FORBIDDEN` |
| FR · BR | FR-ADMIN-02 |

## API-USER-04 — `GET /api/users/:id`

| Item | Detail |
|---|---|
| Auth | Admin |
| Request | `:id` (ObjectId) |
| Success | `200 { "user", "orders": [...] }`; any role, `user` as in API-USER-03; `orders` are the newest 50 that this user placed, same fields as API-ORDER-02 |
| Errors | `404 ERR_NOT_FOUND`, `403` |
| FR · BR | FR-ADMIN-02 |

## API-USER-05 — `POST /api/users/:id/ban`

| Item | Detail |
|---|---|
| Auth | Admin |
| Request | `{ "reason": string }`, 1-300 characters, shown only to admins |
| Validation | Target `role != admin` and not self (Q-48); seller's reserved listings get pending orders cancelled, sessions expired, holds released (Q-51) |
| Success | `200 { "isBanned": true, "banReason", "bannedAt" }`; `sellerIsBanned` synced (Phase 2 req 1). The buyers of a banned seller's cancelled orders get an `order_status` notification. The user is banned even when Stripe fails; banning again repeats the cleanup |
| Errors | `403 ERR_ADMIN_PROTECTED`, `404`, `422` (no reason) |
| FR · BR | FR-ADMIN-02, FR-ADMIN-03, FR-ADMIN-10, FR-ADMIN-11, FR-ADMIN-13, FR-SELLER-07 · BR-ADMIN-01, BR-ADMIN-03, BR-LIST-09 |

## API-USER-06 — `POST /api/users/:id/unban`

| Item | Detail |
|---|---|
| Auth | Admin |
| Request | none; `role != admin` |
| Success | `200 { "isBanned": false }`; sync `sellerIsBanned`; clears `banReason` and `bannedAt` |
| Errors | `403 ERR_ADMIN_PROTECTED`, `404` |
| FR · BR | FR-ADMIN-02, FR-ADMIN-03, FR-ADMIN-13 · BR-ADMIN-01 |

## API-USER-07 — `POST /api/users/:id/promote`

| Item | Detail |
|---|---|
| Auth | Admin |
| Request | none; target not banned, `role != admin` |
| Success | `200 { "role": "seller", "sellerStatus": "approved" }`; open pending application closed as `approved` or approved record created in one transaction (Q-17/Q-49) |
| Errors | `409 ERR_CONFLICT` (banned, or already an approved seller, Q-103), `403 ERR_ADMIN_PROTECTED`, `404` |
| FR · BR | FR-SELLER-05, FR-SELLER-09 · BR-SELLER-03, BR-SELLER-06 |

## Related docs

- [endpoints-index.md](endpoints-index.md)
- [admin.md](admin.md)
- [../domain/roles-and-permissions.md](../domain/roles-and-permissions.md)
