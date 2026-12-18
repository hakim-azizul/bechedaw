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
{ payload } = await jwtVerify(token, jwks, { issuer: BETTER_AUTH_URL, audience: BETTER_AUTH_AUDIENCE, algorithms: ['EdDSA'] })
sub = String(payload.sub)  // must be valid ObjectId string; malformed => 401 (never 500)
user = await users.findById(new ObjectId(sub))   // role, sellerStatus, isBanned
```

- `jose` verifies signature, expiry, issuer, and audience; algorithm is restricted (Q-67).
- Expired token => `401 ERR_AUTH_TOKEN_EXPIRED`. Client refreshes session once and retries the original request; this keeps a logged-in user from being logged out by a normal private-route refresh.
- The JWT `role` claim is never used for an access decision (Q-40).
- `new ObjectId(sub)` is the single conversion point between BetterAuth's string id and MongoDB's `ObjectId`.

## Authorization checks (DB values only)

| Check | Source | Failure |
|---|---|---|
| Authenticated | verified JWT + user row exists | `401` |
| Role | `user.role` from DB | `403 ERR_ROLE_FORBIDDEN` |
| Approved seller | `role=seller` AND `sellerStatus=approved` | `403 ERR_SELLER_NOT_APPROVED` |
| Not banned | `isBanned=false` | `403 ERR_ACCOUNT_BANNED` |
| Admin protected | `role=admin`; no self-ban, no admin-on-admin ban/demotion (Q-48) | `403` |
| Ownership | enforced inside DB query/filter by resource predicate (order: buyer OR seller OR admin); non-owner => 404, wrong role => 403 (Q-67/BR-SEC-04) | `404` / `403` |

Approvals and bans take effect on the next request because authorization reads the DB every time (Q-40).

## Session persistence and private-route refresh

- BetterAuth session cookie is HTTP-only. BetterAuth cookie cache is disabled or set to very short lifetime (Q-74). Next.js middleware is only a first filter (session cookie present); role routing/banned/pending-seller/unauthorized decisions are made in server layouts from a DB-backed session/user read so role/ban changes take effect on next navigation.
- Client API calls send `Authorization: Bearer <JWT>`. JWT is held only in memory (never localStorage/sessionStorage), obtained/re-obtained from BetterAuth token endpoint using session cookie. If access token is expired, client refreshes once and retries original request once; if refresh fails, redirect to login (Q-74).
- Result: refreshing a private route keeps the user logged in (no spurious logout on access-token expiry).

## Ban/unban behavior

- Ban/unban writes `users.isBanned` and `listings.sellerIsBanned` in one DB transaction, then commits (FR-ADMIN-13).
- After commit: revoke BetterAuth sessions for the banned user; cancel seller pending orders and banned user's own pending buyer orders; expire sessions/release reservations (idempotent cleanup). 
- Next.js route guards and server `resolveUser`/`requireNotBanned` honor DB `isBanned` on next request, so banned users are blocked even before cookie expiry.

## Related docs

- [../database/collections/betterauth-internal.md](../database/collections/betterauth-internal.md)
- [../api/middleware.md](../api/middleware.md)
- [security.md](security.md)
- [decisions/ADR-002-betterauth-storage.md](decisions/ADR-002-betterauth-storage.md)