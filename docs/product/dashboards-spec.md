Purpose: Specify dashboard pages, widgets, tables, actions, and data endpoints.

# Dashboards spec

> Every widget/table lists its API source. Status/enum meanings: [../domain/state-machines.md](../domain/state-machines.md). No client-side aggregation.

## User dashboard (`/dashboard/user/*`)

| Page | Widget/Table | Data (API) | Actions | Confirmation |
|---|---|---|---|---|
| Overview | Total Orders, Amount Spent, Wishlist Count, Recent Orders, Recent Reviews | `API-ANALYTICS-01`, `API-WISHLIST-01` | Click-through to detail pages | None |
| My Orders | Orders table (id,title,amount,payment,order status) | `API-ORDER-02` | View detail, cancel (if allowed), retry payment | Cancel order dialog |
| Order detail | Order summary, timeline, seller info, receipt | `API-ORDER-03`, `API-ORDER-09` | Mark delivered (buyer), request refund, download receipt, retry/cancel per state | Mark delivered dialog; refund request confirm |
| My Reviews | Reviews list | `API-REVIEW-02` | View | None |
| Wishlist | Wishlist items | `API-WISHLIST-01` | Remove, open listing | Remove confirm optional |
| Become a Seller | Application status/form | `API-SELLERAPP-02`, `API-SELLERAPP-01`, `API-SELLERAPP-03`, `API-SELLERAPP-07` | Submit/re-apply/upload doc | Submit confirm |
| Profile | Profile form | `API-USER-01`, `API-USER-02` | Save | None |

## Seller dashboard (`/dashboard/seller/*`) (approved only)

| Page | Widget/Table | Data (API) | Actions | Confirmation |
|---|---|---|---|---|
| Overview | Total Listings (active/pending/sold), Orders Received, Sales Revenue, Pending Shipments, Recent Orders | `API-ANALYTICS-02` | Click-through | None |
| My Listings | Listings table | `API-LISTING-07` | Create, edit, delete | Delete listing dialog |
| Create Listing | Form | `API-LISTING-04`, `API-CATEGORY-01`, `API-UPLOAD-01` | Submit | None |
| Edit Listing | Form | `API-LISTING-03`, `API-LISTING-05`, `API-CATEGORY-01` | Save | None |
| My Sales | Sales orders table (exclude pending per Q-71g) | `API-ORDER-08` | Mark shipped, mark delivered (seller) | Ship/deliver confirm |
| My Purchases | Buyer orders table | `API-ORDER-02` | View/cancel/retry as buyer | Cancel dialog |
| Profile | Profile/business info | `API-USER-01`, `API-USER-02` | Save | None |

## Admin dashboard (`/dashboard/admin/*`)

| Page | Widget/Table | Data (API) | Actions | Confirmation |
|---|---|---|---|---|
| Overview | Total users/sellers/listings/orders/revenue, trends | `API-ADMIN-01`, `API-ANALYTICS-03/05/06/07` | Click-through | None |
| Manage Users | Users table | `API-USER-03` | View, ban/unban, promote (per rules) | Ban/unban/promote confirm |
| Manage Sellers | Seller applications/accounts | `API-ADMIN-02`, `API-SELLERAPP-04/05/06` | Approve/reject application | Approve/reject confirm |
| Manage Listings | Listings table | `API-LISTING-01` (admin view) | Approve/reject/remove/feature | Reject/remove/feature confirm |
| Manage Categories | Categories table | `API-CATEGORY-01/03/04/05` | Create/edit/delete | Delete confirm |
| Manage Orders | Orders table | `API-ORDER-10` | View, refund decision | Refund decision confirm |
| Transactions | Payments table + needs-attention | `API-ADMIN-03`, `API-ADMIN-04`, `API-PAYMENT-07` | Retry refund | Retry confirm |
| Manage Reviews | Reviews table | `API-REVIEW-04`, `API-REVIEW-05` | Remove review | Remove review dialog |

## Detail views (Q-78)
Admin order details, user details with their orders, seller listings/sales, and seller buyer info on sales are in-page drawers/dialogs (not routes).

## Required confirmation dialogs (brief)
- Delete listing
- Cancel order
- Admin destructive/moderation actions where irreversible/risky (ban, reject, remove, refund decision, retry refund)

## Related docs

- [sitemap-and-pages.md](sitemap-and-pages.md)
- [../api/endpoints-index.md](../api/endpoints-index.md)
- [../design/dashboard-layouts.md](../design/dashboard-layouts.md)