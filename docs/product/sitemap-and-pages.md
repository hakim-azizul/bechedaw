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
| `/login` | Login | Guests | Logged-in -> role landing; banned user -> `/banned` (Q-82d) |
| `/register` | Register (Buy/Sell intent) | Guests | Logged-in -> role landing; banned user -> `/banned` (Q-82d). `?intent=buy\|sell` only preselects form option; server derives role/sellerStatus (Q-30/Q-82g). |
| `/payment/success` | Payment result | Everyone (message only) | `status` query is only a hint (Q-82c). For logged-in order owner, page fetches real order+payment status from existing order-detail endpoint and displays that; guest/non-owner sees generic message and login prompt, never "confirmed" derived from URL alone. If real status still `pending`, poll every 3s up to 30s, then show "we will notify you when your payment is confirmed". `orderId` is non-secret; order remains protected. No raw gateway data. |
| `/payment/cancel` | Payment cancel | Everyone (message only) | Reads `orderId=<id>`; tells the API that the buyer left the payment (API-ORDER-12). Guest sees message + login prompt. The buyer owner sees how long the item is still kept for them and "Try again", which reopens the same payment page (Q-105), or that they are blocked after 3 cancels (Q-107). Retry/Cancel actions require logged-in buyer owner (Q-75/Q-80). |
| `/banned` | Banned account page | Banned non-admin | Generic message + Logout button; `banReason` never displayed (Q-82d). Banned user visiting `/login` or `/register` is redirected to `/banned`. |
| `/unauthorized` | Unauthorized | Everyone | N/A |
| `*` | Not found | Everyone | 404 |

## Protected pages

| Route | Page | Allowed | Behavior |
|---|---|---|---|
| `/checkout/[listingId]` | Checkout | Logged-in, not banned, buyer-capable (User or Seller including pending/rejected seller) | Guest -> login?next; banned -> /banned; admin -> /unauthorized. Own listing -> blocked with `ERR_OWN_LISTING` message. Non-purchasable -> unavailable state with `ERR_LISTING_RESERVED`/`ERR_LISTING_UNAVAILABLE` (Q-80). Blocked after 3 cancelled payments -> message with the minutes left (Q-107). |
| `/dashboard/user` | User overview | role=user; or seller pending/rejected via buyer features | Per matrix; banned -> /banned |
| `/dashboard/user/orders` | My Orders | role=user; seller pending/rejected | Approved seller redirected to `/dashboard/seller/purchases` (Q-77) |
| `/dashboard/user/orders/[id]` | Order detail | Buyer owner; also approved seller as shared buying page | Shared page renders in viewer's own dashboard shell: seller shell (Buying group active) for approved sellers, user shell otherwise; choice in server layout from DB-backed role (Q-77/Q-82f). |
| `/dashboard/receipts/[orderId]` | Printable receipt | Buyer owner; Admin | Opened by "Download receipt"; "Print / Save as PDF" opens the print window of the browser. Anyone else -> 404; order not paid or refunded -> message. Renders in the viewer's own shell. |
| `/dashboard/user/reviews` | My Reviews | role=user; seller pending/rejected; approved seller shared buying page | Shared shell rule (Q-82f). |
| `/dashboard/user/wishlist` | Wishlist | role=user; seller pending/rejected; approved seller shared buying page | Shared shell rule (Q-82f). |
| `/dashboard/user/become-seller` | Become a Seller application/status | `(user, none)` | `(user, none)` sees form or status; seller pending/rejected and approved sellers redirected to `/dashboard/seller` (Q-77/Q-82e). |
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
| `/dashboard/admin/profile` | Profile | Admin | Same; reuses the profile form (Q-77) |

## Search engines (Q-130)

> ASSUMPTION: the brief has no SEO requirement; this is the owner's request (Q-130).

- Indexed: every page in [Public pages](#public-pages) except the payment pages, `/banned`, `/unauthorized` and the not-found page. Each has its own title ("%s \| Bechedaw.com"), description, canonical URL (Browse with filters names `/listings`), and Open Graph and Twitter tags.
- Noindex: every `/dashboard/*` page, `/checkout/[listingId]`, `/payment/*`, `/banned`, `/unauthorized`, not found, and a listing shown as a preview.
- `/sitemap.xml`: home, the static public pages, active categories and approved listings, read from the public API on each request. `/robots.txt` allows everything except `/dashboard`, `/checkout`, `/payment` and `/api`, and links the sitemap.
- Listing detail, Browse and category pages render their content on the server, so crawlers get it in the HTML.

## Detail views (no routes, Q-78)
- Admin order details, user details with their orders, a seller's listings and sales, and seller's buyer information on sales are in-page drawers/dialogs (not routes).

## Related docs

- [user-journeys.md](user-journeys.md)
- [../architecture/frontend-architecture.md](../architecture/frontend-architecture.md)
- [../api/endpoints-index.md](../api/endpoints-index.md)
