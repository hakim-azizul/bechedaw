Purpose: Define the full route sitemap, page access rules, and unauthorized behavior.

# Sitemap and pages

> UI routing matrix (Q-77). API authorization remains DB-authoritative (Q-40). Guards: [../architecture/frontend-architecture.md](../architecture/frontend-architecture.md). Roles: [../domain/roles-and-permissions.md](../domain/roles-and-permissions.md).

## Routing matrix (Q-77)

| Actor | Allowed | Redirect/behavior |
|---|---|---|
| Guest on any protected route | Public routes only | `/login?next=<safe path>` (`next` validated per NFR-SEC-24) |
| Banned non-admin | No protected routes | `/banned` on every protected route |
| Admin | `/dashboard/admin/*` only | Other dashboards and `/checkout/*` -> `/unauthorized`; post-login landing `/dashboard/admin` |
| role=user | `/dashboard/user/*`, `/checkout/*` | `/dashboard/seller/*`, `/dashboard/admin/*` -> `/unauthorized`; landing `/dashboard/user` |
| role=seller, sellerStatus pending/rejected | `/dashboard/seller` (status page), `/dashboard/user/*` buyer features, `/checkout/*` | `/dashboard/seller/<sub-route>` -> `/dashboard/seller`; `/dashboard/admin/*` -> `/unauthorized`; landing `/dashboard/seller` |
| role=seller, sellerStatus approved | `/dashboard/seller/*`; buyer shared pages `/dashboard/user/orders/[id]`, `/dashboard/user/reviews`, `/dashboard/user/wishlist`; `/dashboard/seller/purchases` | `/dashboard/user`, `/dashboard/user/orders`, `/dashboard/user/profile`, `/dashboard/user/become-seller` -> `/dashboard/seller`, `/dashboard/seller/purchases`, `/dashboard/seller/profile`, `/dashboard/seller`; `/dashboard/admin/*` -> `/unauthorized`; landing `/dashboard/seller` |

## Public pages

| Route | Page | Allowed | Behavior |
|---|---|---|---|
| `/` | Home | Everyone | N/A |
| `/listings` | Browse listings | Everyone | N/A |
| `/listings/[id]` | Listing detail | Everyone (visibility rules Q-80) | approved+not deleted+seller not banned: public with Buy Now; `sold`: shown with Sold badge, no Buy Now; `pending`/`rejected`: owner/admin only with preview banner, 404 others; deleted or seller banned: 404 (admin may view in admin context) |
| `/categories` | Categories index (cards) | Everyone | Navbar "Categories" links here (Q-78) |
| `/categories/[slug]` | Category listings | Everyone | Resolves by category slug (Q-79) |
| `/become-seller` | Become a Seller info | Guests see info page | Guest: info + CTA to `/register?intent=sell` + login link (no application form). Logged-in non-admin redirected per Q-31/Q-77. Admin -> `/unauthorized` (Q-80). |
| `/about` | About | Everyone | N/A |
| `/contact` | Contact (UI only) | Everyone | N/A |
| `/terms` | Terms | Everyone | N/A |
| `/login` | Login | Guests | Logged-in -> role landing |
| `/register` | Register (Buy/Sell intent) | Guests | Logged-in -> role landing |
| `/payment/success` | Payment result | Everyone (message only) | Reads `status=confirmed|refunded|pending&orderId=<id>` (Q-75/Q-80). `orderId` is non-secret; order remains protected. Guest sees message + login prompt. Retry/Cancel actions require logged-in buyer owner. No raw gateway data. |
| `/payment/cancel` | Payment cancel | Everyone (message only) | Reads `orderId=<id>`; no state change. Guest sees message + login prompt. Retry/Cancel actions require logged-in buyer owner (Q-75/Q-80). |
| `/banned` | Banned account page | Banned non-admin | Shown on protected-route access (Q-77/Q-78) |
| `/unauthorized` | Unauthorized | Everyone | N/A |
| `*` | Not found | Everyone | 404 |

## Protected pages

| Route | Page | Allowed | Behavior |
|---|---|---|---|
| `/checkout/[listingId]` | Checkout | Logged-in, not banned, buyer-capable (User or Seller including pending/rejected seller) | Guest -> login?next; banned -> /banned; admin -> /unauthorized. Own listing -> blocked with `ERR_OWN_LISTING` message. Non-purchasable -> unavailable state with `ERR_LISTING_RESERVED`/`ERR_LISTING_UNAVAILABLE` (Q-80). |
| `/dashboard/user` | User overview | role=user; or seller pending/rejected via buyer features | Per matrix; banned -> /banned |
| `/dashboard/user/orders` | My Orders | role=user; seller pending/rejected | Approved seller redirected to `/dashboard/seller/purchases` (Q-77) |
| `/dashboard/user/orders/[id]` | Order detail/receipt | Buyer owner; also approved seller as shared buying page | Shared "Buying" page for approved seller sidebar (Q-77) |
| `/dashboard/user/reviews` | My Reviews | role=user; seller pending/rejected; approved seller shared buying page | Per matrix |
| `/dashboard/user/wishlist` | Wishlist | role=user; seller pending/rejected; approved seller shared buying page | Per matrix |
| `/dashboard/user/become-seller` | Become a Seller application/status | Logged-in non-admin user role context | Approved seller redirected to `/dashboard/seller` (Q-77) |
| `/dashboard/user/profile` | Profile | role=user; seller pending/rejected | Approved seller redirected to `/dashboard/seller/profile` |
| `/dashboard/seller` | Seller overview / status page | role=seller | Pending/rejected seller sees status page (application status, NID upload, re-apply) here (Q-77/Q-78); approved sees overview |
| `/dashboard/seller/listings` | My Listings | Approved seller | Pending/rejected -> redirect `/dashboard/seller` |
| `/dashboard/seller/listings/create` | Create listing | Approved seller | Pending/rejected -> `/dashboard/seller` |
| `/dashboard/seller/listings/[id]/edit` | Edit listing | Approved seller owner | Pending/rejected -> `/dashboard/seller` |
| `/dashboard/seller/sales` | My Sales | Approved seller | Pending/rejected -> `/dashboard/seller` |
| `/dashboard/seller/purchases` | My Purchases | Approved seller (buyer capability) | Pending/rejected buyer purchases use `/dashboard/user/orders` |
| `/dashboard/seller/profile` | Seller profile | Approved seller | Pending/rejected -> `/dashboard/seller` |
| `/dashboard/admin` | Admin overview | Admin | Non-admin -> `/unauthorized`; banned non-admin -> `/banned` |
| `/dashboard/admin/users` | Manage users | Admin | Same |
| `/dashboard/admin/sellers` | Manage sellers/applications | Admin | Same |
| `/dashboard/admin/listings` | Manage listings | Admin | Same |
| `/dashboard/admin/categories` | Manage categories | Admin | Same |
| `/dashboard/admin/orders` | Manage orders | Admin | Same |
| `/dashboard/admin/transactions` | Transactions/needs attention | Admin | Same |
| `/dashboard/admin/reviews` | Manage reviews | Admin | Same |

## Detail views (no routes, Q-78)
- Admin order details, user details with their orders, a seller's listings and sales, and seller's buyer information on sales are in-page drawers/dialogs (not routes).

## Related docs

- [user-journeys.md](user-journeys.md)
- [../architecture/frontend-architecture.md](../architecture/frontend-architecture.md)
- [../api/endpoints-index.md](../api/endpoints-index.md)