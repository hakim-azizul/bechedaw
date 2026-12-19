Purpose: Define the Next.js App Router structure, route groups, guards, and session persistence on refresh.

# Frontend architecture

## App Router structure

```text
app/
  (public)/
    page.tsx                     # Home
    listings/page.tsx            # Browse
    listings/[id]/page.tsx       # Listing detail
    categories/page.tsx          # Categories index (Q-78)
    categories/[slug]/page.tsx   # Category (Q-79)
    become-seller/page.tsx       # Q-31/Q-80 guest info
    about/page.tsx
    contact/page.tsx             # UI only, Q-33
    terms/page.tsx               # Q-27
    checkout/[listingId]/page.tsx  # Q-26/Q-80, protected
    payment/success/page.tsx     # Q-75/Q-80
    payment/cancel/page.tsx      # Q-75/Q-80
    banned/page.tsx              # Q-77/Q-78
    unauthorized/page.tsx
    login/page.tsx
    register/page.tsx            # Buy/Sell intent, Q-30
  dashboard/
    user/page.tsx
    user/orders/page.tsx
    user/orders/[id]/page.tsx
    user/reviews/page.tsx
    user/wishlist/page.tsx       # Q-02
    user/become-seller/page.tsx  # Q-31 shared form
    user/profile/page.tsx
    seller/page.tsx              # approved overview OR pending/rejected status page (Q-77)
    seller/listings/page.tsx
    seller/listings/create/page.tsx
    seller/listings/[id]/edit/page.tsx
    seller/sales/page.tsx
    seller/purchases/page.tsx
    seller/profile/page.tsx
    admin/page.tsx
    admin/users/page.tsx
    admin/sellers/page.tsx
    admin/listings/page.tsx
    admin/categories/page.tsx
    admin/orders/page.tsx
    admin/transactions/page.tsx
    admin/reviews/page.tsx
    admin/profile/page.tsx       # same form as user/profile (Q-77)
    layout.tsx
  not-found.tsx
  layout.tsx
```

## Route guards (Q-77/Q-80)

| Layer | Mechanism | Failure behavior |
|---|---|---|
| `proxy.ts` (Next.js 16's name for middleware) | First filter only: checks session cookie presence for protected routes (Q-74) | Guest -> `/login?next=<safe path>` (`next` validated: same-origin relative path starting with single `/`; reject `//`, schemes, backslashes, control chars; else role landing) |
| Page guard (`guardDashboard`, first line of every dashboard page) | DB-backed session/user read decides role routing/banned/pending-seller/unauthorized (Q-74/Q-77) | Banned non-admin -> `/banned`; apply matrix in [../product/sitemap-and-pages.md](../product/sitemap-and-pages.md) |
| Server/API guard | Express re-reads `role`, `sellerStatus`, `isBanned` from DB by `sub` (Q-40) | `401/403/404` per API rules |
| Seller status | `role=seller` pending/rejected -> `/dashboard/seller` status page only; sub-routes redirect to `/dashboard/seller` | No seller data fetched |
| Admin guard | `role=admin`; admin accounts protected (Q-48) | non-admin -> `/unauthorized` |

Role landing: admin `/dashboard/admin`, user `/dashboard/user`, seller `/dashboard/seller`.

The matrix is one function, `dashboardRedirect` in `lib/redirects.ts`. It runs in the pages, not in the layout, because Next.js does not run a layout again when the user moves between its pages (NFR-SEC-23). The layout only draws the sidebar of the role. `dashboard/[...path]` applies the same guard to unknown addresses and then shows the 404 page.

## Session persistence on refresh

- `/api/auth/*` is proxied from the web origin to the API, so the session cookie is first-party and visible to the middleware and server layouts (Q-83; rules in [auth-architecture.md](auth-architecture.md)).
- BetterAuth stores the session in an HTTP-only cookie; no client-only auth state is authoritative. JWT is held only in memory (never localStorage/sessionStorage), obtained from the token endpoint (API-AUTH-06) using the session cookie, and re-obtained on expiry (one retry) (Q-74).
- Next.js middleware is only a first filter (checks session cookie presence). Role routing (`/dashboard/*`, pending-seller status page, banned page, Unauthorized page) is decided in server layouts from a DB-backed session/user read, so role changes and bans take effect on next navigation (Q-74).
- `lib/session.ts` (server) reads the session for the navbar and the guards; `lib/api.ts` (browser) holds the JWT and does login, logout and all other API calls. Guests cause no session request, because the cookie is checked first.
- API calls include `Authorization: Bearer <JWT>` (cross-domain); Express verifies it via JWKS and then reads DB state (Q-40/Q-74).

## Shared buyer pages shell (Q-82f)

/dashboard/user/orders/[id], /dashboard/user/reviews, and /dashboard/user/wishlist render inside the viewer's own dashboard shell: seller shell (Buying group active) for approved sellers, user shell otherwise. The choice is made in the server layout from the DB-backed role.

## Data flow rules

- A link to `/listings/[id]` for buyers needs `prefetch={false}`: prefetching loads the listing, and the API counts that as a view.
- Featured listings, search results, dashboards, and AI answers load from API endpoints with skeleton loaders and empty states.
- No client-side filtering/sorting of listing data (Challenge 2); no client-side aggregation (Challenge 4).
- Public `/become-seller` and `/dashboard/user/become-seller` share one form component (Q-31); guest sees info + CTA to register (Q-80).

## Related docs

- [auth-architecture.md](auth-architecture.md)
- [../product/sitemap-and-pages.md](../product/sitemap-and-pages.md)
- [../api/conventions.md](../api/conventions.md)
