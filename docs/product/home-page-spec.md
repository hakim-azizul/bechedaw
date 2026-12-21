Purpose: Specify the Home page sections and data sources.

# Home page spec

> Content follows the brief's "Home Page" section. Layout: [../design/page-layouts.md](../design/page-layouts.md).

## Sections (top to bottom)

| # | Section | Content | Data source |
|---|---|---|---|
| 1 | Hero | Banner about buying and selling pre-owned goods, heading, description, relevant image: a carousel of four category images, each linking to its category (Q-117). Primary CTA **"Start Selling"**, secondary CTA **"Explore Listings"** (to `/listings`). | Static |
| 2 | Featured Listings | Cards with image, title, short description, price, category, condition badge, seller location, **View Details** button. | API-LISTING-02 |
| 3 | How Bechedaw.com Works | Four steps with icons: 1. Create your account (as Buyer or Seller). 2. List your product or browse listings. 3. Complete a secure transaction. 4. Receive your product and leave a review. | Static |
| 4 | Popular Categories | Interactive cards: Electronics, Furniture, Vehicles, Books, Fashion, Home Appliances. Each links to `/categories/[slug]`. | API-CATEGORY-01 |
| 5 | Why Choose Bechedaw.com? | Verified Sellers, Moderated Listings, Secure Payments, Community Reviews, AI Shopping Assistant. | Static |
| 6 | Testimonials | Reviews with a rating of 4 or more. Section hidden when there are none (Q-20). | API-REVIEW-06 |
| 7 | Start selling CTA | Encourages users to start selling; same target as "Start Selling". | Static |

Navbar and footer are shared components: [../design/components.md](../design/components.md).

## "Start Selling" target

| Viewer | Target |
|---|---|
| Guest or `role=user` | `/become-seller` (redirects per Q-31/Q-80) |
| Pending or rejected seller | `/dashboard/seller` (status page) |
| Approved seller | `/dashboard/seller/listings/create` |
| Admin | Button hidden |

## States

- Loading: skeleton cards for listings, categories and testimonials.
- Empty: "No listings yet" for featured listings; testimonials hidden.
- Error: friendly inline retry; no raw error.

## Interaction

Motion animations, smooth scrolling and hover feedback follow [../design/motion-and-interaction.md](../design/motion-and-interaction.md).

## Related docs

- [sitemap-and-pages.md](sitemap-and-pages.md)
- [../design/page-layouts.md](../design/page-layouts.md)
- [../api/endpoints-index.md](../api/endpoints-index.md)
