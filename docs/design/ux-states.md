Purpose: Define loading, empty, error, and success states for key pages.

# UX states

## Global
| State | Behavior |
|---|---|
| Loading | Skeletons/spinners matching layout; no layout jump |
| Empty | Icon/illustration + message + primary action |
| Error | Friendly message, retry button, return-home link for fatal errors |
| Success | Toast or inline confirmation; navigate when appropriate |

## Page-specific

| Page/flow | Loading | Empty | Error | Success |
|---|---|---|---|---|
| Browse listings | Card skeleton grid | "No listings found" + clear filters | Retry fetch | Results render |
| Listing detail | Image/content skeleton | Not found page | Retry/return home | Listing renders |
| Checkout | Form skeleton / button loading | Listing unavailable message | Show API error code-friendly message | Redirect to Stripe |
| Payment callback/result | "Verifying payment..." spinner | - | Generic/login prompt for guest/non-owner; for owner show real fetched status (Q-82c) | Owner sees real status from order-detail API; if pending poll every 3s up to 30s then show "we will notify you when your payment is confirmed" |
| Payment cancel page | - | - | - | "Payment cancelled" + Retry payment / Cancel order actions (Q-75); after the third cancel only the minutes until the next order (Q-107) |
| Orders tables | Table skeleton | "No orders yet" | Retry | Rows render |
| Wishlist | Card/list skeleton | "Wishlist is empty" + browse CTA | Retry | Items render |
| Seller listings | Table skeleton | "No listings yet" + create CTA | Retry | Rows render |
| Admin tables | Table skeleton | "No records" | Retry | Rows render |
| Refund needs-attention | Skeleton | "No refunds need attention" | Retry | Rows + retry action |
| AI chat | Typing indicator | Starter prompts | "Assistant unavailable" | Answer shown |

## Payment-specific states (required)
- **Redirecting to Stripe:** button loading + "Redirecting to secure checkout...".
- **Verifying payment:** result page spinner while waiting for confirmed status; backend callback is source of truth.
- **Payment failed/refunded:** show `status=refunded` message and next actions.
- **Session expired:** show expired/cancelled message, offer retry from order page.
- **Refund pending freeze (seller):** when refund request is pending/approved-not-executed, disable ship/deliver actions and show "Refund pending - fulfillment paused" (Q-53).

## Related docs

- [components.md](components.md)
- [../product/dashboards-spec.md](../product/dashboards-spec.md)
- [../api/payment-flow.md](../api/payment-flow.md)
