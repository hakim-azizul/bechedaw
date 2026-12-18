Purpose: Define the full route sitemap, page access rules, and unauthorized behavior.

# Sitemap and pages

> Route guards are implemented per [../architecture/frontend-architecture.md](../architecture/frontend-architecture.md) (middleware first filter; DB-backed layout decisions). Role/status meanings: [../domain/roles-and-permissions.md](../domain/roles-and-permissions.md).

## Public pages

| Route | Page | Allowed | Unauthorized/redirect behavior |
|---|---|---|---|
| `/` | Home | Everyone | N/A |
| `/listings` | Browse listings (search/filter/sort/pagination) | Everyone | N/A |
| `/listings/[id]` | Listing detail | Everyone | N/A |
| `/categories/[slug]` | Category listings | Everyone | N/A |
| `/become-seller` | Become a Seller info/form | Public visitors; logged-in users redirected | Logged-in user -> `/dashboard/user/become-seller` (Q-31) |
| `/about` | About | Everyone | N/A |
| `/contact` | Contact (UI only, Q-33) | Everyone | N/A |
| `/terms` | Terms (Q-27) | Everyone | N/A |
| `/login` | Login | Guests | Logged-in -> role dashboard |
| `/register` | Register (Buy/Sell intent, Q-30) | Guests | Logged-in -> role dashboard |
| `/payment/success` | Payment result page | Buyer returning from backend callback | If not logged in, allow viewing status message but no protected actions; page reads `status=confirmed|refunded|pending` query (Q-75) |
| `/payment/cancel` | Payment cancel page | Buyer returning from Stripe cancel_url | No state change; offers "Retry payment" and "Cancel order" (Q-75) |
| `/unauthorized` | Unauthorized | Everyone | N/A |
| `*` | Not found | Everyone | 404 page with return-home action |

## Protected pages

| Route | Page | Allowed roles/status | Unauthorized behavior |
|---|---|---|---|
| `/checkout/[listingId]` | Checkout (shipping confirm + start Stripe) | Logged-in, not banned, buyer-capable (User or Seller) | Guest -> `/login?next=...`; banned -> `/banned` page; seller-only blocked states use Unauthorized where applicable |
| `/dashboard/user` | User overview | User (buyer-capable), including pending/rejected seller using buyer features (Q-37) | Guest -> login; banned -> banned page; admin/seller role mismatch -> Unauthorized |
| `/dashboard/user/orders` | My Orders | Same as user dashboard | Same |
| `/dashboard/user/orders/[id]` | Order detail/receipt | Order owner (buyer) or admin via admin route | Non-owner -> 404 from API; wrong role/page access -> Unauthorized |
| `/dashboard/user/reviews` | My Reviews | Buyer-capable user | Guest/banned/role mismatch as above |
| `/dashboard/user/wishlist` | Wishlist (Q-02) | Buyer-capable user | Same |
| `/dashboard/user/become-seller` | Become a Seller application/status (shared form, Q-31) | Logged-in user (non-admin) | Guest -> login; banned -> banned page |
| `/dashboard/user/profile` | Profile | Logged-in user | Same |
| `/dashboard/seller` | Seller overview | `role=seller` | Guest -> login; banned -> banned page; wrong role -> Unauthorized; `sellerStatus!=approved` -> seller status page (no seller data) |
| `/dashboard/seller/listings` | My Listings | Approved seller | Same; pending/rejected -> seller status page |
| `/dashboard/seller/listings/create` | Create listing | Approved seller | Same |
| `/dashboard/seller/listings/[id]/edit` | Edit listing | Approved seller owner | Same; non-owner -> 404/Unauthorized per guard |
| `/dashboard/seller/sales` | My Sales | Approved seller | Same |
| `/dashboard/seller/purchases` | My Purchases | Seller (buyer capability) | Guest/banned/wrong role -> as above; pending seller uses `/dashboard/user/orders` for buyer purchases (Q-37) |
| `/dashboard/seller/profile` | Seller profile | Seller | Same as seller dashboard |
| `/dashboard/admin` | Admin overview | Admin | Guest -> login; wrong role -> Unauthorized |
| `/dashboard/admin/users` | Manage users | Admin | Same |
| `/dashboard/admin/sellers` | Manage sellers/applications | Admin | Same |
| `/dashboard/admin/listings` | Manage listings | Admin | Same |
| `/dashboard/admin/categories` | Manage categories | Admin | Same |
| `/dashboard/admin/orders` | Manage orders | Admin | Same |
| `/dashboard/admin/transactions` | Transactions/refunds needs attention | Admin | Same |
| `/dashboard/admin/reviews` | Manage reviews | Admin | Same |

## Special states

| State | Page/behavior |
|---|---|
| Pending seller (registered as seller) | Can sign in; sees seller status page with NID upload / application status; can use `/dashboard/user/*` buyer features (Q-37). No seller listing management. |
| Rejected seller | Sees rejection reason and re-apply action (new application). |
| Banned user | Sees banned page; API returns `403 ERR_ACCOUNT_BANNED`. |
| Wrong role | `/unauthorized` page. |

## Related docs

- [user-journeys.md](user-journeys.md)
- [../architecture/frontend-architecture.md](../architecture/frontend-architecture.md)
- [../api/endpoints-index.md](../api/endpoints-index.md)