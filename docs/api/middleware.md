Purpose: Define the Express middleware chain, including JWT/JWKS verification, DB-authoritative authorization, ownership checks, and the Stripe raw-body mount.

# Middleware

> Chain order is specified in [`../architecture/backend-architecture.md`](../architecture/backend-architecture.md). Authorization rules: [`../domain/roles-and-permissions.md`](../domain/roles-and-permissions.md).

| Middleware | Responsibility | Failure |
|---|---|---|
| `cors` | Allow only `CLIENT_ORIGIN` | `403` |
| `rawBody` (webhook only) | Mount `express.raw({ type: 'application/json' })` on `POST /api/payments/webhook` **before** the JSON parser (Q-42, BR-PAY-07) | `400` on invalid body |
| `express.json()` | Parse JSON for all other routes; skipped on webhook | `400` |
| `verifyJwt` | `jose` `createRemoteJWKSet` + `jwtVerify`; validates signature, expiry, issuer; attaches `sub` and routing-only `role` | `401` |
| `resolveUser` | Convert `sub` string to `ObjectId`; read `role`, `sellerStatus`, `isBanned` from DB; attach `req.user` | `401` if user missing |
| `requireRole(...roles)` | Authorize from **DB** `req.user.role` only, never JWT claim (Q-40) | `403` |
| `requireApprovedSeller` | `role=seller` AND `sellerStatus=approved` | `403` or pending status page |
| `requireNotBanned` | `isBanned=false` | `403` |
| `requireOwnership(field)` | Compare resource owner id to `req.user._id` inside the query filter (no IDOR, FR-AUTH-07, BR-SEC-04); per-resource predicates (order: buyer OR seller OR admin) | `404` for non-owner, `403` for wrong role |
| `validate(schema)` | Zod validation of body/query/params; produces `error.details[]` | `422` |
| `rateLimit(bucket)` | Auth, checkout, AI, upload buckets | `429` |

## resolveUser contract

```js
const { payload } = await jwtVerify(token, jwks, { issuer: BETTER_AUTH_URL });
const user = await users.findById(new ObjectId(String(payload.sub)));
// authorization uses user.role / user.sellerStatus / user.isBanned only
```

- `sub` is the string form of `users._id`; one conversion point (`new ObjectId`).
- A ban or approval change takes effect on the next request without token refresh (Q-40).
- `$lookup` sides must both be `ObjectId` ([../database/overview.md](../database/overview.md)).

## Webhook mount order

```text
app.post('/api/payments/webhook', express.raw({ type: 'application/json' }), webhookController)
app.use(express.json())
// all other routers
```

Invalid `stripe-signature` → `400`; duplicate events are idempotent (BR-PAY-02).

## Related docs

- [auth architecture](../architecture/auth-architecture.md)
- [security](../architecture/security.md)
- [payment-flow.md](payment-flow.md)
