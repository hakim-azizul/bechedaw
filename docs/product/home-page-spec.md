Purpose: Specify the Home page sections and data sources.

# Home page spec

## Sections (top to bottom)

| Section | Content | Data source (API) | Notes |
|---|---|---|---|
| Hero | Value proposition, search CTA, "Browse listings" / "Sell an item" CTAs | Static + link to `/listings` | Clear primary CTA; responsive |
| Featured categories | Category cards (name, image/icon, count optional) | `API-CATEGORY-01` | Equal-height cards; navbar "Categories" links to `/categories` index (Q-78) |
| Featured/latest listings | Listing cards grid | `API-LISTING-02` / `API-LISTING-01` | Only approved, not banned, not deleted (BR-LIST-03) |
| How it works | 3 steps: List / Buy / Receive | Static | Trust-building |
| Trust stats | Counts (users/listings/orders) optional | `API-ANALYTICS-03` public-safe variant not exposed; use static or admin-approved public aggregate only if added. Default static/marketing copy. | Do not expose private admin metrics without endpoint |
| Testimonials | Dynamic reviews with rating >= 4 | `API-REVIEW-06` / `API-ANALYTICS-09` | Hide section when empty (Q-20) |
| CTA banner | Register / Become a seller | Static | Role-aware links |
| Footer | Links, contact, Terms, new X logo | Static | Terms route `/terms` (Q-27); X logo (not Twitter bird) |

## States
- Loading: skeleton cards for categories/listings/testimonials.
- Empty: hide testimonials; show "No listings yet" for listings.
- Error: friendly inline retry; no raw error.

## Related docs

- [sitemap-and-pages.md](sitemap-and-pages.md)
- [../design/page-layouts.md](../design/page-layouts.md)
- [../api/endpoints-index.md](../api/endpoints-index.md)