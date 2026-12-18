Purpose: Define the role-by-resource action matrix, including pending, rejected, banned, and seller-as-buyer states.

# Roles & permissions (RBAC)

> Role and status enums: [state-machines.md](state-machines.md). Enforcement rules: [business-rules.md](business-rules.md). Every `✗` must also be enforced server-side, not only in the UI (BR-AUTH-06, BR-AUTH-05).

## Role definitions

| Code | Role | `role` | `sellerStatus` | `isBanned` | Notes |
|---|---|---|---|---|---|
| R1 | Admin | `admin` | absent | `false` | Full oversight; not a buyer in v1. |
| R2 | User (buyer) | `user` | absent | `false` | Can browse, buy, wishlist, review. |
| R3 | Seller (approved) | `seller` | `approved` | `false` | Full seller + buyer capabilities. |
| R4 | Pending seller | `seller` | `pending` | `false` | Status page with NID upload; no seller APIs (Q-05); full buyer capabilities (Q-84). |
| R5 | Rejected seller (register path) | `seller` | `rejected` | `false` | May re-apply; no seller APIs; full buyer capabilities (Q-84). |
| R6 | Rejected applicant (upgrade path) | `user` | absent | `false` | Rejected application record; may re-apply. |
| R7 | Banned user/seller | any | any | `true` | No access; listings hidden; admin keeps order visibility (Q-07, Q-18). |
| R8 | Seller acting as buyer | `seller` | `approved` | `false` | Identical to R2 for purchase flows. |

Legend: `✓` allowed · `✗` denied (server-enforced) · `C` conditional (guard listed in note).

## Public & account

| Role | Browse approved listings | View listing detail | Login / logout | Edit own profile | Apply via public `/become-seller` |
|---|---|---|---|---|---|
| R1 Admin | ✓ | ✓ | ✓ | ✓ | ✗ |
| R2 User | ✓ | ✓ | ✓ | ✓ | ✓ |
| R3 Seller (approved) | ✓ | ✓ | ✓ | ✓ | ✓ (redirected to dashboard route, Q-31) |
| R4 Pending seller | ✓ | ✓ | ✓ | ✓ (status page also) | ✗ (status page with document upload) |
| R5 Rejected seller | ✓ | ✓ | ✓ | ✓ | ✗ (re-apply from status page) |
| R6 Rejected applicant | ✓ | ✓ | ✓ | ✓ | ✓ |
| R7 Banned | ✓ (public pages only) | ✓ (public pages only) | ✓ (login leads only to `/banned`, Q-82d) | ✗ | ✗ |
| R8 Seller-as-buyer | ✓ | ✓ | ✓ | ✓ | ✓ (redirected, Q-31) |

## Listings

| Role | Create listing | Edit/delete own listing | View own listing table | Moderate others' listings | Feature/unfeature | Delete category |
|---|---|---|---|---|---|---|
| R1 Admin | ✗ | ✓ (moderation) | ✓ (all) | ✓ | ✓ | ✓ if no attached listings (BR-LIST-06) |
| R2 User | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| R3 Seller (approved) | ✓ (BR-LIST-02) | ✓ (price frozen when reserved/confirmed, BR-LIST-03) | ✓ | ✗ | ✗ | ✗ |
| R4 Pending seller | ✗ (BR-AUTH-05) | ✗ | ✗ | ✗ | ✗ | ✗ |
| R5 Rejected seller | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| R6 Rejected applicant | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| R7 Banned | ✗ | ✗ (listings hidden, not deleted) | ✗ | ✗ | ✗ | ✗ |
| R8 Seller-as-buyer | ✓ | ✓ | ✓ | ✗ | ✗ | ✗ |

## Orders, fulfillment & payments

| Role | Buy Now / checkout | View own purchases | View orders received | Mark shipped | Mark delivered | Request refund | Decide refund |
|---|---|---|---|---|---|---|---|
| R1 Admin | ✗ | ✗ | ✓ (all orders) | ✗ | ✗ | ✗ | ✓ (BR-PAY-06) |
| R2 User | ✓ | ✓ | ✗ | ✗ | ✓ (BR-ORDER-05) | ✓ before `delivered` | ✗ |
| R3 Seller (approved) | ✓ | ✓ | ✓ | ✓ | ✓ (BR-ORDER-05) | ✓ for own purchases | ✗ |
| R4 Pending seller | ✓ (Q-84) | ✓ | ✗ | ✗ | ✓ own purchases | ✓ | ✗ |
| R5 Rejected seller | ✓ (Q-84) | ✓ | ✗ | ✗ | ✓ own purchases | ✓ | ✗ |
| R6 Rejected applicant | ✓ | ✓ | ✗ | ✗ | ✓ | ✓ | ✗ |
| R7 Banned | ✗ | ✗ | ✗ (admin retains visibility) | ✗ | ✗ | ✗ | ✗ |
| R8 Seller-as-buyer | ✓ | ✓ | ✓ | ✓ (for own sales) | ✓ | ✓ | ✗ |

## Reviews, wishlist & trust

| Role | Review a delivered order | View own reviews | Wishlist add/remove | See seller trust score | Remove any review |
|---|---|---|---|---|---|
| R1 Admin | ✗ | ✗ | ✗ | ✓ | ✓ (FR-REVIEW-04) |
| R2 User | ✓ (own order, once, BR-REVIEW-01, BR-REVIEW-02) | ✓ | ✓ | ✓ | ✗ |
| R3 Seller (approved) | ✓ (own purchase) | ✓ | ✓ | ✓ | ✗ |
| R4 Pending seller | ✓ (own purchase, Q-84) | ✓ | ✓ | ✓ | ✗ |
| R5 Rejected seller | ✓ (own purchase, Q-84) | ✓ | ✓ | ✓ | ✗ |
| R6 Rejected applicant | ✓ | ✓ | ✓ | ✓ | ✗ |
| R7 Banned | ✗ | ✗ | ✗ | ✗ | ✗ |
| R8 Seller-as-buyer | ✓ | ✓ | ✓ | ✓ | ✗ |

> ASSUMPTION: Q-84 - R4 and R5 have every buyer capability; Q-05 restricts only seller features.

## Dashboards, admin & analytics

| Role | `/dashboard/user` | `/dashboard/seller` | `/dashboard/admin` | Manage users | Manage sellers | Manage listings | Manage orders | Manage transactions | Platform analytics |
|---|---|---|---|---|---|---|---|---|---|
| R1 Admin | ✗ | ✗ | ✓ | ✓ (ban/unban, promote, BR-ADMIN-01, BR-ADMIN-03) | ✓ (approve/reject, suspend/ban) | ✓ | ✓ (refund decisions) | ✓ | ✓ |
| R2 User | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| R3 Seller (approved) | Shared buyer pages only (Q-77) | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | Own totals only (FR-ANALYTICS-01) |
| R4 Pending seller | ✓ (Q-84) | Status page only (Q-05) | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| R5 Rejected seller | ✓ (Q-84) | Status page only (re-apply) | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| R6 Rejected applicant | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| R7 Banned | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| R8 Seller-as-buyer | Shared buyer pages only (Q-77) | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | Own seller totals |

## Notifications & AI

| Role | Notification bell / dropdown | Toast feedback | Bechedaw Assistant |
|---|---|---|---|
| Guest | ✗ | ✓ | ✓ (stricter rate limit, Q-85) |
| R1 Admin | ✓ | ✓ | ✓ |
| R2 User | ✓ | ✓ | ✓ |
| R3 Seller (approved) | ✓ | ✓ | ✓ |
| R4 Pending seller | ✓ | ✓ | ✓ |
| R5 Rejected seller | ✓ | ✓ | ✓ |
| R6 Rejected applicant | ✓ | ✓ | ✓ |
| R7 Banned | ✗ | ✗ | As a guest only |
| R8 Seller-as-buyer | ✓ | ✓ | ✓ |

## Ownership guards (IDOR)

| Guard | Rule | BR |
|---|---|---|
| Order access | Ownership enforced inside query filter: `buyerId` or `sellerId` must equal caller unless Admin; non-owner returns `404`, wrong role `403`. | BR-AUTH-06, BR-REVIEW-02, BR-SEC-04 |
| Review creation | `order.buyerId` must equal caller and `order.status=delivered`; `reviews.orderId` unique. | BR-REVIEW-01, BR-REVIEW-02 |
| Listing mutation | `listings.sellerId` must equal caller and caller must be approved; non-owner returns `404`. | BR-LIST-02, BR-SEC-04 |
| Seller application | Only its owner may view; Admin may review all; non-owner returns `404`. | BR-SELLER-05, BR-SEC-04 |
| Payment initiation | Order must exist, belong to caller, and not be `cancelled`. | BR-ORDER-04 |

## UI routing matrix (Q-77)
UI route access follows [../product/sitemap-and-pages.md](../product/sitemap-and-pages.md) (Q-77). API authorization remains DB-authoritative (Q-40); UI routing is not a security boundary.

## Related docs

- [state-machines.md](state-machines.md)
- [business-rules.md](business-rules.md)
- [glossary.md](glossary.md)
- [functional requirements](../requirements/functional-requirements.md)
