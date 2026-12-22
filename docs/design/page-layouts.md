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
How it works:       (1)---(2)---(3)---(4)   numbered steps joined by a line; down the left side on mobile
Popular categories: [Card][Card][Card]
                    [Card][Card][Card]
Why choose:         [1][2][3][4][5]
Testimonials:       [Quote][Quote][Quote]   (hidden when none)
Start selling CTA   (the one dark green band, Q-120)
Footer
```

## Browse listings (`/listings`)
```text
[Filters sidebar, sticky]  [Search box]
  Category                 [Result count ........ Sort by]
  Condition (radio)        [Active filters chips]
  Price range (BDT)        [Listing card grid: 3 a row]
  Location                 [Pagination]
  [Apply] [Clear all]
```
Below 1024 px the sidebar is hidden and a Filters button beside the search box opens the same filters in a drawer from the left; the grid shows 2 cards a row from 640 px and 1 below. Category pages (`/categories/[slug]`) use the same layout without the Category filter (Q-118).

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
Split layout (Q-121). From 1024 px: a forest green panel on the left with a faint collage of category photos, the heading "Give good things a second home" and three trust points (Verified sellers, Secure payments, Community reviews); it stays in view while the form scrolls. Right: a cream form card on light sage dots, with Log in / Register tabs (the Log in tab keeps a safe `?next`). Below 1024 px the green panel is a small banner above the form. Register shows two large selectable cards, "I want to buy" and "I want to sell", with icons (`?intent=sell` preselects Sell); Sell adds the business name and a note that an admin approves sellers before they can list. No social login (Q-38).

## Banned page (/banned) (Q-77/Q-78)
Centered message explaining account is banned and contact/support info.

## Payment result/cancel
Centered status card with icon, message from `status=confirmed|refunded|pending` (Q-75), actions (View order / Retry / Back to listings).

## Related docs

- [dashboard-layouts.md](dashboard-layouts.md)
- [components.md](components.md)
- [../product/sitemap-and-pages.md](../product/sitemap-and-pages.md)
