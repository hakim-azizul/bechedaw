Purpose: Define the API base URL, response envelope, error format, validation shape, pagination, and authentication header.

# API conventions

> Single source of truth for endpoints: [endpoints-index.md](endpoints-index.md). Enums: [`../domain/state-machines.md`](../domain/state-machines.md).

## Base URL & auth

| Item | Value |
|---|---|
| Base URL | `/api` (e.g. `https://api.bechedaw.com/api/listings`) |
| Auth header | `Authorization: Bearer <JWT>` on protected routes |
| Session | BetterAuth HTTP-only cookie on the web origin; accepted only by the cookie-authenticated `/api/auth/*` endpoints, which the web app proxies (Q-83). All other protected routes are Bearer-only (Q-74). |
| Content type | `application/json` except upload endpoints |

## Success envelope

```json
{
  "success": true,
  "data": { "id": "507f1f77bcf86cd799439012" },
  "meta": { "page": 1, "limit": 12, "total": 36, "totalPages": 3, "hasNext": true }
}
```

`meta` is present only on paginated responses.

## Error envelope

```json
{
  "success": false,
  "error": {
    "code": "ERR_PAY_DUPLICATE",
    "message": "A paid payment already exists for this order.",
    "details": [{ "field": "orderId", "code": "DUPLICATE", "message": "..." }]
  }
}
```

Machine-readable codes: ERR_AUTH_*, ERR_ROLE_*, ERR_SELLER_NOT_APPROVED, ERR_ACCOUNT_BANNED, ERR_VALIDATION, ERR_NOT_FOUND, ERR_CONFLICT, ERR_OWN_LISTING, ERR_LISTING_RESERVED, ERR_LISTING_UNAVAILABLE, ERR_ORDER_NOT_PURCHASABLE, ERR_CHECKOUT_BLOCKED, ERR_ORDER_PAID, ERR_INVALID_STATUS, ERR_NOT_PAID, ERR_REFUND_*, ERR_REVIEW_EXISTS, ERR_PAY_*, ERR_UPLOAD_*, ERR_AI_*, ERR_RATE_LIMIT, ERR_DATABASE_UNAVAILABLE, ERR_INTERNAL.

## Status code usage

| Code | Use |
|---|---|
| `400` | Malformed request / invalid query parameter / regex escape failure |
| `401` | Missing, invalid, or expired JWT (`ERR_AUTH_TOKEN_EXPIRED` for expiry); no session |
| `403` | Role, approval, ban, or ownership-role check failed (wrong role) |
| `404` | Resource does not exist or is not visible to caller (includes non-owner access to prevent enumeration, BR-SEC-04) |
| `409` | Invariant conflict: duplicate review/payment/application, stale reservation, refund freeze, soft-delete guard |
| `422` | Schema validation failure (field-level details in `error.details`) |
| `429` | Rate limit exceeded on auth, checkout, AI, or upload |
| `500` | Unexpected error; generic message, no stack trace |
| `503` | Database unreachable, or Stripe cannot open a payment page (`ERR_PAY_UNAVAILABLE`) |

## Validation error shape

`details[]` entries: `{ "field": "<dotted.path>", "code": "<MACHINE_CODE>", "message": "<human readable>" }`. Client and server share Zod schemas where practical.

## Pagination

`?page=1&limit=12`; `limit` max 50, default 12; response `meta` as above. Sort/pagination applied in MongoDB before the response (Challenge 2).

## Sorting dashboard lists (Q-119)

`?sort=<name>` takes only the names that the endpoint lists; anything else is `422 ERR_VALIDATION`. Without `sort`, the first name is used. Every sort ends with `_id`, so pages never repeat or skip an item.

| Name | MongoDB sort |
|---|---|
| `newest` | `{ createdAt: -1, _id: -1 }` |
| `oldest` | `{ createdAt: 1, _id: 1 }` |
| `name` | `{ name: 1, _id: 1 }`, case-insensitive (collation `en`) |
| `amount_desc`, `amount_asc` | `{ amount: -1 \| 1, _id }` |
| `rating_desc`, `rating_asc` | `{ rating: -1 \| 1, _id }` |
| `price_asc`, `price_desc`, `popular` | Listing sorts, see [listings.md](listings.md) |

## Search parameter contract (Q-57)

`q` is escaped before building a case-insensitive `$regex` over `title` and `description` via `$or`; `location` is an escaped case-insensitive "contains" regex. Regex metacharacters in user input are escaped server-side.

## API-SYSTEM-01 — `GET /api/health`

| Item | Detail |
|---|---|
| Auth | Public |
| Request | none |
| Success | `200 { "status": "ok", "database": "connected" }`; no version, host or environment details |
| Errors | `503 ERR_DATABASE_UNAVAILABLE` when the database cannot be reached |
| FR · BR | NFR-REL-01 |

## API-SYSTEM-02 — `GET /`

| Item | Detail |
|---|---|
| Auth | Public |
| Request | none |
| Success | `200 { "name": "Bechedaw API", "status": "ok" }`; plain JSON without the standard envelope |
| Errors | none |
| FR · BR | NFR-REL-01 |

Opening the server URL must not show a 404. The endpoint never touches the database.

## Related docs

- [endpoints-index.md](endpoints-index.md)
- [middleware.md](middleware.md)
- [listings.md](listings.md)
