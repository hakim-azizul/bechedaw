Purpose: Define the Express middleware chain, including JWT/JWKS verification, DB-authoritative authorization, ownership checks, and the Stripe raw-body mount.

# Middleware

> Chain order is specified in [../architecture/backend-architecture.md](../architecture/backend-architecture.md). Auth rules: [../domain/roles-and-permissions.md](../domain/roles-and-permissions.md). Errors: [conventions.md](conventions.md).

## Chain order

1. `trust proxy` = `1` (Vercel is the one proxy; gives the client IP for rate limiting, Q-99).
2. `helmet()`
3. `cors` (allow only exact `CLIENT_ORIGIN`; allow `Authorization` and `Content-Type` headers; never throw 403; requests with no `Origin` header are allowed for non-browser/callback clients)
4. `POST /api/payments/webhook` mounted with `express.raw({ type: 'application/json', limit: '1mb' })` **before** JSON parser (BR-PAY-07)
5. `express.json({ limit: '1mb' })` for all other routes, including `/api/auth/*`. BetterAuth's own handler serves only `GET /api/auth/jwks` and `GET /api/auth/token`, which have no body. Its other endpoints are not mounted and return `404`, so API-AUTH-01/02 are the only way in.
   Then, for every `/api/*` route, `client.connect()`: it returns at once when connected and reconnects after a failed first connection (the driver does not do that by itself). Failure => `503 ERR_DATABASE_UNAVAILABLE`.
6. `rateLimit(bucket, key)`, called inside the route like `validate` (Q-99), because some keys (email, user) are known only there
7. route-level: `requireUser` (skipped for PUBLIC ROUTES), which always runs `verifyJwt` -> `resolveUser` -> `requireNotBanned` as one guard, so no protected route can forget a step (Q-98); then `requireRole` / `requireApprovedSeller` where needed. Ownership is checked in the service's query with `ownedBy`. For optional-auth public routes (Q-82a) run `optionalAuth` instead of required `verifyJwt`: valid Bearer token is resolved like `verifyJwt`+`resolveUser` (DB values only); missing token => anonymous; invalid/expired token => anonymous (never 401 on that route).
8. controller; it calls `validate(schema, data)` first. Express 5 forwards errors of async controllers by itself (Q-94)
9. 404 handler (unknown route) -> central error handler (standard error envelope, no stack traces in production)

## Middleware responsibilities

| Middleware | Responsibility | Failure |
|---|---|---|
| `helmet` | Security headers | - |
| `cors` | Allow only `CLIENT_ORIGIN`; do not reject missing `Origin` | misconfig => 500 at boot; never 403 for normal CORS handling |
| `rawBody` (webhook only) | Preserve raw body for Stripe signature verification | `400` invalid body |
| `express.json()` | Parse JSON (size-limited) | `400` malformed / `413` too large |
| `verifyJwt` | Read only `Authorization: Bearer <token>`; `jose` `createRemoteJWKSet` + `jwtVerify`; verify signature, expiry, issuer AND audience; restrict algorithm to BetterAuth-configured algorithm (default EdDSA); attach `sub` and routing-only `role` claim (never used for authorization) | expired => `401 ERR_AUTH_TOKEN_EXPIRED`; missing/invalid/malformed `sub` => `401 ERR_AUTH_INVALID_TOKEN` (never 500). Only a failed JWKS download is a `500`: a server fault must not log users out |
| `optionalAuth` (Q-82a/Q-85) | For listing detail and the AI assistant: if Bearer present, verify/resolve same as `verifyJwt`+`resolveUser` (DB values only); if missing, continue anonymous; if invalid/expired, continue anonymous (never 401) | no auth error on this route |
| `resolveUser` | `new ObjectId(String(payload.sub))` (single conversion point); load `role`, `sellerStatus`, `isBanned` from DB; attach `req.user` | user missing => `401` |
| `requireRole(...roles)` | Authorize from DB `req.user.role` only (Q-40) | wrong role => `403 ERR_ROLE_FORBIDDEN` |
| `requireApprovedSeller` | `role=seller` AND `sellerStatus=approved` | pending/not approved => `403 ERR_SELLER_NOT_APPROVED` |
| `requireNotBanned` | `isBanned=false` (DB) | banned => `403 ERR_ACCOUNT_BANNED` |
| `ownedBy(user, ...ownerFields)` (Q-98) | Function that returns the ownership part of a query filter (empty for admins). Enforces ownership inside the DB query/filter predicate (no separate post-fetch existence leak). Per-resource: listing seller owner/admin; order buyer OR seller OR admin; review reviewer/admin; seller application owner/admin; payment owner via order buyer/seller or admin. | non-owner/non-visible => `404 ERR_NOT_FOUND`; wrong role => `403` (BR-SEC-04) |
| `validate(schema, data)` | Function called inside the route (Q-94); returns the typed data. Zod schema for body/query/params; strict object schemas reject unknown keys (prevents mass assignment of role/status/isBanned/price/amount); explicit coercion for query numbers/booleans; never pass raw `req.query` to a Mongo filter | `422 ERR_VALIDATION` with `error.details[]` |
| `rateLimit(bucket, key)` | Counts requests per key in the MongoDB collection `rateLimits`; limits below | `429 ERR_RATE_LIMIT`; the message says when to retry |

## Rate limits (Q-99)

Requests per fixed 15-minute window. Each bucket is added by the task that builds its endpoint.

| Bucket | Key | Limit | Used by |
|---|---|---:|---|
| `auth-ip` | client IP | 100 | API-AUTH-01 and API-AUTH-02 together |
| `login-email` | email | 10 | API-AUTH-02, failed attempts only |
| `upload` | user | 30 | API-UPLOAD-01 |
| `checkout` | user | 20 | Checkout session endpoints |
| `ai-user` | user | 30 | API-AI-01, API-AI-02 |
| `ai-guest` | client IP | 20 | API-AI-01, API-AI-02 |

The same collection counts cancelled payments per buyer and listing (Q-107): `_id` (`payment-cancel:buyerId:listingId`), `cancelledAt` (dates of the last 30 minutes), `expiresAt` (30 minutes after the latest one). Three dates mean that the buyer is blocked until `expiresAt`.

Counter document: `_id` (`bucket:key:windowStart`), `count`, `expiresAt` (TTL index, so MongoDB deletes old counters).

## PUBLIC ROUTES (skip required `verifyJwt`; may use `optionalAuth` per Q-82a)

Exact public routes (method+path): `GET /` (API-SYSTEM-02), `GET /api/health` (API-SYSTEM-01), `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/jwks`, `POST /api/ai/chat` and `GET /api/ai/categories` (both `optionalAuth`, Q-85), `GET /api/categories`, `GET /api/categories/:slug`, `GET /api/listings`, `GET /api/listings/featured`, `GET /api/listings/:id` (`optionalAuth`), `GET /api/reviews/seller/:sellerId`, `GET /api/reviews/testimonials`, `GET /api/payments/callback` (Stripe session verified server-side), `POST /api/payments/webhook` (Stripe signature verified). `GET /api/auth/session`, `GET /api/auth/token` and `POST /api/auth/logout` also skip `verifyJwt`: they authenticate with the session cookie (Q-83). All other `/api/*` routes require JWT + DB user unless explicitly added here.

## resolveUser contract

```js
const { payload } = await jwtVerify(token, jwks, { issuer: BETTER_AUTH_URL, audience: BETTER_AUTH_AUDIENCE, algorithms: ['EdDSA'] });
const sub = String(payload.sub);
if (!/^[a-fA-F0-9]{24}$/.test(sub)) throw err(401, 'ERR_AUTH_INVALID_TOKEN');
const user = await users.findOne({ _id: new ObjectId(sub) });
// authorization uses user.role / user.sellerStatus / user.isBanned only
```

- JWT `role` claim is routing hint only (Q-40). Ban/approval takes effect on next request.
- Ban/unban revokes BetterAuth sessions after commit (FR-ADMIN-13, Q-67) and Next.js guards honor `isBanned`.

## Error/async handling

- Express 5 passes rejected promises of async controllers to the central error handler; no wrapper is used (Q-94).
- Central error handler returns the standard envelope (`{ success:false, error:{ code, message, details? } }`), maps known errors, and hides stack traces in production.
- 404 handler returns `ERR_NOT_FOUND` for unknown routes.

## Related docs

- [conventions.md](conventions.md)
- [payment-flow.md](payment-flow.md)
- [../architecture/auth-architecture.md](../architecture/auth-architecture.md)
- [../architecture/security.md](../architecture/security.md)
