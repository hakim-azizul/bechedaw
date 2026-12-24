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
Start selling CTA   (dark green band, like the hero, Q-129)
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

## About (`/about`)

Q-125, Q-129. A plain cream hero: the intro on the left, a neat 2 × 2 grid of the newest approved listing photos on the right, all with the card corner and the card shadow, no tilt and no frame (below the text up to 1023 px; plain tiles when the photos cannot be loaded). "Our story" on white: a coral before card (social media groups) and a teal after card (Bechedaw.com), side by side from 768 px. "What makes us different": six cards, each icon on its own accent tint, lifting on hover. A stats strip on light sage with live numbers only (approved listings, active categories), counting up once. A dark green band with Explore Listings and Start Selling.

## Contact (`/contact`)

Q-125, Q-129, Q-33. On plain cream. Left: the heading, then a white card with email and location and Quick help, every icon forest green on the light sage tint (How refunds work and How to sell open the assistant; Payments opens the Terms page at Buying and payment). Right (below up to 1023 px): the form card with name, email, Subject (Order, Listing, Selling, Other) and message, which turns into an animated thank-you after a valid send. Nothing is sent.

## Auth pages
Split layout (Q-121, Q-123). From 1024 px a colorful banner sits beside the form and stays in view while the form scrolls; below 1024 px it is a short strip of the same colors above the fields. The form card is on a light tint (flat and full width below 640 px). There are no Log in / Register tabs (the navbar has Login): a link under the form says "Already have an account? Log in" on register and "New here? Create an account" on login. Login: a warm banner with a bright collage of four category photos and "Pre-owned goods from checked sellers". Register: a Buy / Sell segmented toggle at the top of the form (`?intent=sell` preselects Sell). Buy: the banner on the left, in mustard, teal and coral, with the photo collage, "Find good things for less", "Buy from checked sellers near you and pay safely by card." and three highlights (Verified sellers, Secure payments, Community reviews). Sell: the form slides to the left and a terracotta and coral banner on the right shows "Sell what you no longer use", "Add photos and a price, and reach buyers across Bangladesh." and three numbered steps (Get approved, List your item, Get paid by card); the form adds the business name and a note that an admin approves sellers before they can list. Login keeps a safe `?next`. No social login (Q-38).

## Banned page (/banned) (Q-77/Q-78)
Centered message explaining account is banned and contact/support info.

## Payment result/cancel
Centered status card with icon, message from `status=confirmed|refunded|pending` (Q-75), actions (View order / Retry / Back to listings).

## Related docs

- [dashboard-layouts.md](dashboard-layouts.md)
- [components.md](components.md)
- [../product/sitemap-and-pages.md](../product/sitemap-and-pages.md)
