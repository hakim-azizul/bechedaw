Purpose: Define BetterAuth storage, JWT/JWKS verification in Express, and DB-authoritative authorization.

# Auth architecture

## BetterAuth configuration

- Framework: BetterAuth with the **MongoDB adapter**; user model name is `users` (Q-29).
- `role` and `sellerStatus` are `additionalFields` with `input: false`; the client sends only `intent: buy | sell` (Q-30).
- Password hash is stored in the internal `account` collection, **not** `users.password` (Q-29).
- JWT plugin issues a short-lived token containing `sub` (string form of `users._id`) and `role` (routing hint only).
- BetterAuth runs inside `api/` (Express). The browser reaches it only through the proxy below.

## First-party auth proxy (Q-83)

`web/` and `api/` are on different domains, so a cookie set by the API domain would be invisible to the Next.js guards. Therefore:

| Rule | Detail |
|---|---|
| Proxy | A Next.js rewrite forwards `/api/auth/:path*` on the web origin to the same path on `NEXT_PUBLIC_API_URL`. Only `/api/auth/*` is proxied; every other API call goes straight to the API with a Bearer token. |
| Cookie | Set on the web origin: HTTP-only, `Secure` in production, `SameSite=Lax`, host-only (no `Domain` attribute). |
| `BETTER_AUTH_URL` | The **web** origin. It is the BetterAuth base URL and the JWT issuer. The web origin is also the only trusted origin. |
| JWKS | Express fetches keys from its own public URL (`API_URL`), not through the proxy. |
| Server layouts | Call `GET /api/auth/session` (API-AUTH-04) on the API, forwarding the incoming `Cookie` header, with caching disabled. |
| Local development | Same proxy with the two localhost origins, so local and production behave alike. |

> ASSUMPTION: Q-83 - rewrite forwarding of `Set-Cookie`, and BetterAuth behavior with a base URL that differs from its host, must be proven on the deployed URLs on 2026-12-18 before other auth work starts.

## JWKS verification in Express

```text
jwks = createRemoteJWKSet(new URL(`${API_URL}/api/auth/jwks`))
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
- Client API calls send `Authorization: Bearer <JWT>`. JWT is held only in memory (never localStorage/sessionStorage), obtained/re-obtained from the token endpoint (API-AUTH-06) using the session cookie. If access token is expired, client refreshes once and retries original request once; if refresh fails, redirect to login (Q-74).
- Result: refreshing a private route keeps the user logged in (no spurious logout on access-token expiry).

## Ban/unban behavior

- Ban/unban writes `users.isBanned` and `listings.sellerIsBanned` in one DB transaction, then commits (FR-ADMIN-13).
- After commit: revoke BetterAuth sessions for the banned user; cancel seller pending orders and banned user's own pending buyer orders; expire sessions/release reservations (idempotent cleanup). 
- Revocation signs the banned user out. If they log in again the login succeeds, and the server layout sends them to `/banned` (Q-82d); every other protected API returns `403 ERR_ACCOUNT_BANNED`.
- Next.js route guards and server `resolveUser`/`requireNotBanned` honor DB `isBanned` on next request, so banned users are blocked even before cookie expiry.

## Related docs

- [../database/collections/betterauth-internal.md](../database/collections/betterauth-internal.md)
- [../api/middleware.md](../api/middleware.md)
- [security.md](security.md)
- [decisions/ADR-002-betterauth-storage.md](decisions/ADR-002-betterauth-storage.md)
