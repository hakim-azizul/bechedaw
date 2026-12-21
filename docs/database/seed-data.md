Purpose: Define what is seeded by script and which demo data the owner creates by hand on the live site (Q-96).

# Seed data

> All ids are `ObjectId` ([overview.md](overview.md)). Enums: [`../domain/state-machines.md`](../domain/state-machines.md).

## Seeded by script

Scripts can run more than once without creating duplicates.

### Categories

Electronics, Furniture, Vehicles, Books, Fashion, Home Appliances, all `isActive=true`, plus the inactive Sports & Outdoors to test filtering.

Script: `npm run seed:categories` in `api/` (`src/seed/categories.ts`). Each category has a free-license Unsplash photo, stored in our Cloudinary at 1200x900 (4:3, the card shape in [../design/design-tokens.md](../design/design-tokens.md)).

### Listings

They belong to the owner's approved seller account, so that account must exist first.

Script: `npm run seed:listings -- <seller email>` in `api/` (`src/seed/listings.ts`), after `seed:categories`. It stops if the account is not an approved, unbanned seller. Each listing has a free-license Unsplash photo of the item, stored in our Cloudinary at 1200x900.

| Status | Count | Notes |
|---|---|---|
| `approved` | 34 | Three pages at page size 12, at least five in each active category, in Dhaka, Chattogram, Sylhet, Khulna and Rajshahi, with prices in BDT. Eight have `isFeatured=true` (two full home page rows). Includes a used iPhone in Dhaka under 30,000 BDT, for the AI assistant example in the brief. |
| `pending` | 3 | Awaiting admin approval. |
| `rejected` | 2 | With `rejectionReason` set. |

Production had 35 approved listings after the seed: these 34 plus one made by hand on the live site while testing the listing flow (TASK-C-23).

Each listing has a realistic `title`, `description`, `images[]`, `price`, `categoryId`, `condition`, `location`, varied `views` (popularity sort), and `createdAt` spread across months (newest sort).

## Created by hand on the live site

| Data | How |
|---|---|
| User and seller accounts | Register on the site (Buy and Sell). |
| Admin account | Register on the site, then change `role` to `admin` in the `users` collection in Atlas. |
| Pending and rejected sellers, banned user | Register extra accounts; the admin decides in the dashboard. |
| Orders, payments, reviews, notifications | Use the site with Stripe test cards. |

Real demo passwords are written only in the root README, at submission (NFR-OPS-02).

## Verification checklist

Passed on the production database on 2026-12-21 (TASK-S-35).

- [x] The admin, user and seller accounts log in and reach their dashboards.
- [x] Pending seller's seller-only API calls return `403`.
- [x] Browse page shows at least two pages of approved listings.
- [x] Banned-seller and soft-deleted listings are absent from public results.
- [x] Admin dashboard aggregates return non-zero values.
- [x] Duplicate review and duplicate paid-payment attempts fail with `409`.

## Related docs

- [overview.md](overview.md)
- [aggregation-pipelines.md](aggregation-pipelines.md)
- [../planning/testing-plan.md](../planning/testing-plan.md)
