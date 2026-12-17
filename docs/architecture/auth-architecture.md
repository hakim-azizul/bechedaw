Purpose: Define BetterAuth storage, JWT/JWKS verification in Express, and DB-authoritative authorization.

# Auth architecture

## BetterAuth configuration

- Framework: BetterAuth with the **MongoDB adapter**; user model name is `users` (Q-29).
- `role` and `sellerStatus` are `additionalFields` with `input: false`; the client sends only `intent: buy | sell` (Q-30).
- Password hash is stored in the internal `account` collection, **not** `users.password` (Q-29).
- JWT plugin issues a short-lived token containing `sub` (string form of `users._id`) and `role` (routing hint only).

## JWKS verification in Express

```text
jwks = createRemoteJWKSet(new URL(`${BETTER_AUTH_URL}/api/auth/jwks`))
{ payload } = await jwtVerify(token, jwks, { issuer: BETTER_AUTH_URL })
sub = String(payload.sub)
user = await users.findById(new ObjectId(sub))   // role, sellerStatus, isBanned
```

- `jose` verifies signature, expiry, and issuer; a tampered or expired token → `401`.
- The JWT `role` claim is never used for an access decision (Q-40).
- `new ObjectId(sub)` is the single conversion point between BetterAuth's string id and MongoDB's `ObjectId`; `$lookup` requires matching types on both sides.

## Authorization checks (DB values only)

| Check | Source | Failure |
|---|---|---|
| Authenticated | verified JWT + user row exists | `401` |
| Role | `user.role` from DB | `403` |
| Approved seller | `role=seller` AND `sellerStatus=approved` | `403` or pending status page |
| Not banned | `isBanned=false` | `403` |
| Admin protected | `role=admin`; no self-ban, no admin-on-admin ban/demotion (Q-48) | `403` |
| Ownership | `buyerId`/`sellerId`/`reviewerId`/`sellerApplication.userId` equals caller unless admin | `403` |

Approvals and bans take effect on the next request without a token refresh because authorization reads the DB every time (Q-40).

## Session persistence

BetterAuth session cookie is HTTP-only; Next middleware and the client rehydrate from BetterAuth on refresh, so private routes keep the session and do not redirect to login.

## Related docs

- [../database/collections/betterauth-internal.md](../database/collections/betterauth-internal.md)
- [middleware reference](../api/middleware.md)
- [security.md](security.md)
- [decisions/ADR-002-betterauth-storage.md](decisions/ADR-002-betterauth-storage.md)
