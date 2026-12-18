Purpose: Define the Next.js App Router structure, route groups, guards, and session persistence on refresh.

# Frontend architecture

## App Router structure

```text
app/
├── (public)/
│   ├── page.tsx                     # Home (UI-HOME)
│   ├── listings/page.tsx            # Browse (UI-BROWSE)
│   ├── listings/[id]/page.tsx       # Listing detail (UI-DETAIL)
│   ├── categories/[slug]/page.tsx   # Category (UI-CATEGORY)
│   ├── become-seller/page.tsx       # Q-31: redirects logged-in users
│   ├── about/page.tsx
│   ├── contact/page.tsx             # UI only, Q-33
│   └── terms/page.tsx               # Q-27
├── (auth)/
│   ├── login/page.tsx
│   └── register/page.tsx            # Buy/Sell intent, Q-30
├── checkout/[listingId]/page.tsx    # Q-26, protected
├── dashboard/
│   ├── user/page.tsx                # overview
│   ├── user/orders/page.tsx
│   ├── user/orders/[id]/page.tsx
│   ├── user/reviews/page.tsx
│   ├── user/become-seller/page.tsx  # Q-31 shared form
│   ├── user/wishlist/page.tsx       # Q-02 section D
│   ├── user/profile/page.tsx
│   ├── seller/page.tsx              # approved only; pending sees status page
│   ├── seller/listings/page.tsx
│   ├── seller/listings/create/page.tsx
│   ├── seller/listings/[id]/edit/page.tsx
│   ├── seller/sales/page.tsx
│   ├── seller/purchases/page.tsx
│   ├── seller/profile/page.tsx
│   ├── admin/page.tsx
│   ├── admin/users/page.tsx
│   ├── admin/sellers/page.tsx
│   ├── admin/listings/page.tsx
│   ├── admin/categories/page.tsx
│   ├── admin/orders/page.tsx
│   ├── admin/transactions/page.tsx
│   ├── admin/reviews/page.tsx
│   └── layout.tsx                   # shared dashboard shell
├── not-found.tsx                    # 404
├── unauthorized/page.tsx
└── layout.tsx                       # Navbar + Footer
```

## Route guards

| Layer | Mechanism | Failure behavior |
|---|---|---|
| Next middleware | Reads BetterAuth session cookie; redirects unauthenticated users away from private routes | Redirect to `/login?next=<route>` |
| Client guard | Role check using the JWT `role` claim as a **routing hint only** (Q-40) | Redirect to `/unauthorized` |
| Server/API guard | Express re-reads `role`, `sellerStatus`, `isBanned` from DB by `sub` (Q-40) | `403` JSON error |
| Seller guard | `sellerStatus != approved` → status page with NID upload (Q-05) | Status page, no seller data fetched |
| Admin guard | `role=admin`; admin accounts cannot be banned or demoted (Q-48) | `/unauthorized` |

## Session persistence on refresh

- BetterAuth stores the session in an HTTP-only cookie; no client-only auth state is authoritative. JWT is held only in memory (never localStorage/sessionStorage), obtained from BetterAuth token endpoint using session cookie, and re-obtained on expiry (one retry) (Q-74).
- Next.js middleware is only a first filter (checks session cookie presence). Role routing (`/dashboard/*`, pending-seller status page, banned page, Unauthorized page) is decided in server layouts from a DB-backed session/user read, so role changes and bans take effect on next navigation (Q-74).
- API calls include `Authorization: Bearer <JWT>` (cross-domain); Express verifies it via JWKS and then reads DB state (Q-40/Q-74).
- Logout clears the cookie and invalidates the session server-side.

## Data flow rules

- Featured listings, search results, dashboards, and AI answers load from API endpoints with skeleton loaders and empty states.
- No client-side filtering/sorting of listing data (Challenge 2); no client-side aggregation (Challenge 4).
- Public `/become-seller` and `/dashboard/user/become-seller` share one form component (Q-31).

## Related docs

- [auth-architecture.md](auth-architecture.md)
- [../product/sitemap-and-pages.md](../product/sitemap-and-pages.md)
- [../api/conventions.md](../api/conventions.md)
