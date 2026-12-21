Purpose: Specify dashboard shell layouts for user, seller, and admin.

# Dashboard layouts

## Shell
```text
[Topbar: breadcrumb/title | bell | user menu]
[Sidebar nav] [Main content]
```
Mobile: sidebar collapses to drawer; topbar keeps bell/menu.

## User dashboard
- Overview: stat cards row + recent orders table + recent reviews list.
- Orders: Orders/Payments tabs + list toolbar (Q-119) + table/cards + pagination.
- Order detail: summary, status timeline, payment/receipt box, actions.
- Reviews/Wishlist/Profile/Become-seller: focused single-column forms/lists.

## Seller dashboard (approved, Q-77/Q-82f)
- Shared buyer pages (/dashboard/user/orders/[id], /dashboard/user/reviews, /dashboard/user/wishlist) render in seller shell for approved seller (Buying group active), otherwise user shell; decided in server layout from DB-backed role.
- Sidebar includes **Buying** group: My Purchases (/dashboard/seller/purchases), Order detail shared (/dashboard/user/orders/[id]), My Reviews (/dashboard/user/reviews), Wishlist (/dashboard/user/wishlist).
- Overview: stat cards + recent orders.
- Listings: table with status badges, actions (edit/delete).
- Create/Edit: two-column form on desktop (details/media) single column mobile.
- Sales: table with fulfillment actions.

## Pending/rejected seller status page
```text
[Status badge]
[Message / rejection reason]
[Upload NID / Re-apply action]
[Link to buyer dashboard features]
```

## Admin dashboard
- Detail views (order/user/seller sales+buyer info) open as drawers/dialogs, not routes (Q-78).
- Overview: KPI cards + charts/tables.
- Management pages: list toolbar + data table + row actions + confirmation dialogs.
- List toolbar on every dashboard list (Q-119): one bar above the list with search on the left, the filters, then Clear and "Sort by" on the right. A choice in a list applies at once; typed values apply with Enter or the Search/Apply button. No left filter sidebar, because the menu sidebar is there. Below 640 px every filter is a full-width row, so Sort by stays reachable. Tabs that switch what the page shows (Accounts/Applications, Orders/Payments) stay above the bar.
- Transactions: needs-attention section above full transactions table.

## Related docs

- [page-layouts.md](page-layouts.md)
- [../product/dashboards-spec.md](../product/dashboards-spec.md)
- [components.md](components.md)
