Purpose: Specify public page layouts and wireframes.

# Page layouts

## Global layout
```text
[Navbar]
[Page content]
[Footer]
```

## Home (`/`)
```text
Hero:               [Heading + text + Start Selling | Explore Listings] [Category carousel]   (carousel below the text on mobile)
Featured listings:  [Listing][Listing][Listing][Listing]
How it works:       [1] [2] [3] [4]
Popular categories: [Card][Card][Card]
                    [Card][Card][Card]
Why choose:         [1][2][3][4][5]
Testimonials:       [Quote][Quote][Quote]   (hidden when none)
Start selling CTA
Footer
```

## Browse listings (`/listings`)
```text
[Search + filters bar]
[Active filters chips]
[Result count + sort]
[Listing card grid]
[Pagination]
```

## Listing detail (`/listings/[id]`)
```text
[Image gallery] [Title/price/condition/category/location/seller]
                [Trust score: average rating + review count, or "No reviews yet"]
[Description]
[Buy Now / Wishlist]
[Seller reviews]
```

## Checkout (`/checkout/[listingId]`)
```text
[Order summary card] [Shipping/contact form]
[Total = listing price]
[Pay with Stripe] [Cancel]
```

## Auth pages
Centered card, brand mark, form, helper links.

## Banned page (/banned) (Q-77/Q-78)
Centered message explaining account is banned and contact/support info.

## Payment result/cancel
Centered status card with icon, message from `status=confirmed|refunded|pending` (Q-75), actions (View order / Retry / Back to listings).

## Related docs

- [dashboard-layouts.md](dashboard-layouts.md)
- [components.md](components.md)
- [../product/sitemap-and-pages.md](../product/sitemap-and-pages.md)
