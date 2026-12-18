Purpose: Define authentication endpoints and the BetterAuth JWKS route.

# Auth endpoints

> The browser calls every endpoint here on the **web** origin; Next.js proxies `/api/auth/*` to Express (Q-83, [../architecture/auth-architecture.md](../architecture/auth-architecture.md)). API-AUTH-01 to 04 are our own routes wrapping BetterAuth's server API; 05 and 06 are served by its JWT plugin. Mount order: [middleware.md](middleware.md).
> Conventions: [conventions.md](conventions.md). RBAC: [`../domain/roles-and-permissions.md`](../domain/roles-and-permissions.md).

## API-AUTH-01 — `POST /api/auth/register`

| Item | Detail |
|---|---|
| Auth | Public |
| Request | `{ "name", "email", "password", "profileImage?", "intent": "buy" | "sell", "businessName?" }` — client sends **intent only**, never `role` (Q-30) |
| Validation | Email unique (`409`); password min 6 with upper+lower (`422`); `intent` required; `businessName` required when `intent=sell` |
| Success | `201 { "userId", "role", "sellerStatus", "session" }` — Buy → `(user, none)` active; Sell → `(seller, pending)` + application with `nidOrDocument=null` (Q-44) |
| Errors | `409 ERR_EMAIL_EXISTS`, `422 ERR_VALIDATION`, `429 ERR_RATE_LIMIT` |
| FR · BR | FR-AUTH-01, FR-AUTH-02, FR-AUTH-04, FR-AUTH-08 · BR-AUTH-01, BR-AUTH-02, BR-AUTH-03, BR-SELLER-01 |

## API-AUTH-02 — `POST /api/auth/login`

| Item | Detail |
|---|---|
| Auth | Public |
| Request | `{ "email", "password" }` |
| Validation | Both required; rate limited |
| Success | `200 { "user": { "role", "sellerStatus", "isBanned" } }`; BetterAuth session cookie set. The client then gets its JWT from API-AUTH-06. A banned user can log in but is sent to `/banned` (Q-82d). |
| Errors | `401 ERR_INVALID_CREDENTIALS`, `429 ERR_RATE_LIMIT` |
| FR · BR | FR-AUTH-03 · BR-AUTH-02 |

## API-AUTH-03 — `POST /api/auth/logout`

| Item | Detail |
|---|---|
| Auth | Session cookie |
| Request | none |
| Success | `200 { "loggedOut": true }`; cookie cleared, session invalidated |
| Errors | `401` |
| FR · BR | FR-AUTH-03 |

## API-AUTH-04 — `GET /api/auth/session`

| Item | Detail |
|---|---|
| Auth | Session cookie; also called by Next.js server layouts with the forwarded cookie |
| Request | none |
| Success | `200 { "user", "role", "sellerStatus", "isBanned" }` — used to rehydrate private routes on refresh |
| Errors | `401 ERR_AUTH_INVALID_TOKEN` (no valid session) |
| FR · BR | FR-AUTH-03, FR-AUTH-10 · BR-AUTH-04 |

## API-AUTH-05 — `GET /api/auth/jwks`

| Item | Detail |
|---|---|
| Auth | Public |
| Request | none |
| Success | `200` JWKS document used by `jose` in Express ([middleware.md](middleware.md)) |
| Errors | `500` |
| FR · BR | FR-AUTH-06 · BR-AUTH-04 |

## API-AUTH-06 — `GET /api/auth/token`

| Item | Detail |
|---|---|
| Auth | Session cookie |
| Request | none |
| Success | `200 { "token" }` — short-lived JWT, kept in memory only and sent as `Authorization: Bearer` to all other APIs (Q-74). Response uses BetterAuth's own shape, not the standard envelope. |
| Errors | `401` when there is no valid session |
| FR · BR | FR-AUTH-03, FR-AUTH-06 · BR-SEC-02 |

> FR-AUTH-05 (Google social login) is DEFERRED (Q-38) and intentionally has no endpoint in v1.

## Related docs

- [endpoints-index.md](endpoints-index.md)
- [middleware.md](middleware.md)
- [../architecture/auth-architecture.md](../architecture/auth-architecture.md)
