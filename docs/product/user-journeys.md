Purpose: Map primary end-to-end user journeys for Bechedaw.com.

# User journeys

## 1. Buyer purchase

```mermaid
flowchart TD
  A[Browse listings] --> B[View listing detail]
  B --> C{Logged in & not banned?}
  C -- No --> D[Login/Register]
  C -- Yes --> E[Checkout page /checkout/:listingId]
  E --> F[POST /api/orders/checkout]
  F --> G[Stripe Checkout]
  G --> H{Payment result}
  H -- Success --> I[Backend callback verifies]
  I --> J[Redirect success page status=confirmed/refunded/pending]
  H -- Cancel --> K[Frontend cancel page: Retry or Cancel order]
  K --> L[Retry payment] --> F
  K --> M[Cancel order] --> N[Order cancelled, reservation released]
```

## 2. Seller application (existing user)

```mermaid
flowchart TD
  A[User dashboard / Become a Seller] --> B[Submit application + document]
  B --> C[Pending review]
  C --> D{Admin decision}
  D -- Approve --> E[Seller approved]
  D -- Reject --> F[Rejected; can re-apply]
  E --> G[Seller dashboard unlocked]
```

## 3. Listing moderation

```mermaid
flowchart TD
  A[Seller creates listing] --> B[Pending]
  B --> C{Admin review}
  C -- Approve --> D[Approved/public]
  C -- Reject --> E[Rejected with reason]
  E --> F[Seller edits & resubmits] --> B
  D --> G[Admin may remove/feature/unfeature per rules]
```

## 4. Fulfillment and refund

```mermaid
flowchart TD
  A[Order confirmed] --> B[Seller marks shipped]
  B --> C[Buyer or seller marks delivered]
  A --> D[Buyer requests refund (eligibility rules)]
  D --> E{Admin decision}
  E -- Reject --> F[Order continues]
  E -- Approve --> G[Refund executed via Stripe]
  G --> H{Refund success?}
  H -- Yes --> I[Order/payment refunded; listing restored only if still confirmed]
  H -- No --> J[Needs-attention retry]
```

## Related docs

- [sitemap-and-pages.md](sitemap-and-pages.md)
- [../api/payment-flow.md](../api/payment-flow.md)
- [../domain/state-machines.md](../domain/state-machines.md)
