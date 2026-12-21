Purpose: Specify dashboard pages, widgets, tables, actions, and data endpoints.

# Dashboards spec

> Every widget/table lists its API source. Status/enum meanings: [../domain/state-machines.md](../domain/state-machines.md). No client-side aggregation.

## User dashboard (`/dashboard/user/*`)

| Page | Widget/Table | Data (API) | Actions | Confirmation |
|---|---|---|---|---|
| Overview | Total Orders, Amount Spent, Wishlist Count, Recent Orders, Recent Reviews | `API-ANALYTICS-01`, `API-WISHLIST-01` | Click-through to detail pages | None |
| My Orders | Orders table (id, title, amount, payment status, order status) | `API-ORDER-02` | View detail, download receipt (paid), mark delivered (shipped), leave review (delivered, `API-REVIEW-01`), cancel (`API-ORDER-04`), retry payment (`API-PAYMENT-01`), request refund (`API-ORDER-07`) | Cancel order dialog; mark delivered dialog; refund request dialog |
| My Orders: Payments tab | Payment history (transaction id, amount, method, status, date) | `API-PAYMENT-05` (`scope=mine`) | Open order | None |
| Order detail | Listing details, seller info, amount, payment status, timeline, receipt | `API-ORDER-03`, `API-ORDER-09` | Mark as Delivered (`API-ORDER-06`, after shipping), Leave a Review (`API-REVIEW-01`, after delivery), request refund (`API-ORDER-07`), download receipt (opens `/dashboard/receipts/[orderId]`, a page to print or save as PDF), retry/cancel per state | Mark delivered, refund request and cancel dialogs |
| My Reviews | Reviews list | `API-REVIEW-02` | View | None |
| Wishlist | Wishlist items | `API-WISHLIST-01` | Remove, open listing | Remove confirm optional |
| Become a Seller | Application status/form | `API-SELLERAPP-02`, `API-SELLERAPP-01`, `API-SELLERAPP-03`, `API-SELLERAPP-07` | Submit/re-apply/upload doc | Submit confirm |
| Profile | Profile form | `API-USER-01`, `API-USER-02` | Save | None |

## Seller dashboard (`/dashboard/seller/*`) (approved only)

| Page | Widget/Table | Data (API) | Actions | Confirmation |
|---|---|---|---|---|
| Overview | Total Listings (active/pending/sold), Orders Received, Sales Revenue, Pending Shipments, Recent Orders. Charts: listing status distribution (donut), monthly revenue (line) | `API-ANALYTICS-02`, `API-ANALYTICS-04` | Click-through | None |
| My Listings | Listings table | `API-LISTING-07` | Create, edit, delete (`API-LISTING-06`) | Delete listing dialog |
| Create Listing | Form | `API-LISTING-04`, `API-CATEGORY-01`, `API-UPLOAD-01` | Submit | None |
| Edit Listing | Form | `API-LISTING-03`, `API-LISTING-05`, `API-CATEGORY-01` | Save | None |
| My Sales | Orders table with refund requests and buyer info, amount, payment status, order status (excludes pending, Q-71g) | `API-ORDER-08` | Mark shipped (`API-ORDER-05`), mark delivered (`API-ORDER-06`) | Ship/deliver confirm |
| My Sales: Payments tab | Payment history for own sales | `API-PAYMENT-05` (`scope=sales`) | Open order | None |
| My Purchases | Same table, tabs and actions as the user's My Orders | `API-ORDER-02`, `API-PAYMENT-05` (`scope=mine`) | Same as My Orders | Same as My Orders |
| Profile | Profile/business info | `API-USER-01`, `API-USER-02` | Save | None |

## Admin dashboard (`/dashboard/admin/*`)

| Page | Widget/Table | Data (API) | Actions | Confirmation |
|---|---|---|---|---|
| Overview | Total users, sellers (pending + approved), listings (active/pending/sold), orders, revenue, pending seller applications. Charts: monthly listings and orders (line), monthly revenue (line), listing status (donut), popular categories (bar), application approvals (bar) | `API-ANALYTICS-03`, `API-ANALYTICS-06`, `API-ANALYTICS-07` | Click-through | None |
| Manage Users | Users table, search by name or email | `API-USER-03` | View details with orders (`API-USER-04`), ban/unban (`API-USER-05/06`), promote (`API-USER-07`) | Ban/unban/promote confirm |
| Manage Sellers | Accounts tab filtered by `sellerStatus`; Applications tab with Incomplete badge | `API-ADMIN-02`, `API-SELLERAPP-04` | Approve/reject (`API-SELLERAPP-05/06`), view document (`API-UPLOAD-02`), suspend/ban and unban (`API-USER-05/06`), view listings (`API-ADMIN-05`) and sales (`API-ORDER-10`) by `sellerId` | Approve/reject/ban confirm |
| Manage Listings | Listings table in any status; search, filter, sort | `API-ADMIN-05` | Approve (`API-LISTING-08`), reject (`API-LISTING-09`), feature (`API-LISTING-10`), remove (`API-LISTING-11`) | Reject/remove confirm |
| Manage Categories | Categories table | `API-CATEGORY-01/03/04/05` | Create/edit/delete | Delete confirm |
| Manage Orders | Orders table; search by id or user; filter by status, payment status, date; "Refund requested" shows the open refund requests in one click (Q-113) | `API-ORDER-10` | View, approve/reject refund (`API-ORDER-11`) | Refund decision confirm |
| Transactions | Payments table (transaction id, order id, buyer, seller, amount, method, status), revenue total, needs-attention list | `API-ADMIN-03`, `API-ADMIN-04` | Retry refund (`API-PAYMENT-07`) | Retry confirm |
| Manage Reviews | Reviews table | `API-REVIEW-04`, `API-REVIEW-05` | Remove review | Remove review dialog |
| Profile | Same form as the user profile (Q-77) | `API-USER-01`, `API-USER-02` | Save profile | None |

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
