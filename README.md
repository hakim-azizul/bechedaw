# Bechedaw.com: Community Buy & Sell Marketplace for Pre-Owned Goods

Bechedaw.com is a full-stack, role-based marketplace where people buy and sell pre-owned goods in their area. It replaces messy social media buy-and-sell groups with one place that has approved sellers, approved listings, search, secure online payment, buyer reviews, admin oversight and an AI shopping assistant.

- **Live site:** https://bechedaw-kappa.vercel.app
- **API:** https://bechedawserver.vercel.app (health check: `/api/health`)
- **Repository:** one repository for both parts. `web/` = client (Next.js), `api/` = server (Express).

## Test credentials

| Role | Email | Password | Notes |
|---|---|---|---|
| Admin | admin@info.com | Admin123 | Full admin dashboard |
| Buyer (User) | buyer@info.com | Buyer123 | Has orders, reviews and a wishlist |
| Seller | seller@info.com | Seller123 | Approved; owns the demo listings |
| Pending seller | seller@pending.com | Seller123 | Waiting for admin approval, cannot list yet |
| Rejected seller | seller@rejected.com | Seller123 | Application rejected |
| Banned buyer | buyer@ban.com | Buyer123 | Sees the banned page |
| Banned seller | seller@ban.com | Seller123 | Banned; their listing is hidden |

**Stripe test card:** `4242 4242 4242 4242`, any future expiry date, any CVC, any postcode. Payments are in Stripe test mode, so no real money is charged.

**Bechedaw Assistant:** open the chat button on any page and ask, for example, *"I need a used iPhone under 30,000 BDT in Dhaka"*.

## Key features

**Roles and accounts**
- Three roles, Admin, User (Buyer) and Seller, with role checks on every API route and every dashboard page.
- Email and password login with BetterAuth; the API checks a signed JWT against the public keys (JWKS).
- Register as a buyer or seller. Sellers upload documents and need admin approval before they can list. Buyers can apply later through "Become a Seller".

**Listings and search**
- Sellers create listings with Cloudinary images; each listing needs admin approval before it is public.
- Browse with server-side search, category, condition, price range and location filters, sorting (newest, price, popularity) and pagination.
- Listing details with photos, seller info, the seller's rating and reviews, and a wishlist button.

**Orders and payments**
- Buy Now with Stripe Checkout. The price always comes from the database, never from the browser.
- The listing is reserved during checkout, so it cannot be paid for twice.
- Order status (pending, confirmed, shipped, delivered, cancelled, refunded) is kept separate from payment status.
- Sellers ship orders, buyers confirm delivery, buyers can cancel or ask for a refund, and the admin approves refunds through Stripe.
- Payment history and a printable receipt.

**Reviews and notifications**
- One review per delivered order; sellers get an average rating.
- In-app notifications (bell) and toast messages for approvals, orders, payments and refunds.

**Admin**
- Approve or reject sellers and listings, ban and unban users, feature listings, remove reviews, and manage categories, orders, refunds and transactions.

**Dashboards and AI**
- Admin, seller and buyer dashboards with stats and charts built from MongoDB aggregation pipelines.
- Bechedaw Assistant (Google Gemini) finds listings, answers platform questions and suggests alternatives. It only gets public listing data.

**Design**
- Responsive on mobile, tablet and desktop, with loading skeletons, empty states, a custom 404 page and an unauthorized page.

## npm packages

### `web/` (client: Next.js)

| Package | Used for |
|---|---|
| next, react, react-dom | App Router framework and UI |
| tailwindcss, @tailwindcss/turbopack, tw-animate-css | Styling and animation classes |
| shadcn, radix-ui, class-variance-authority, cn | ShadCN UI components |
| lucide-react | Icons |
| motion | Animations |
| sonner | Toast notifications |
| zod | Form validation |
| typescript, eslint, eslint-config-next, @types/* | Type checking and linting (dev) |

### `api/` (server: Express)

| Package | Used for |
|---|---|
| express | HTTP server and routes |
| better-auth | Registration, login, sessions and JWT/JWKS |
| jose | Checks JWTs against the JWKS |
| mongodb | Official MongoDB driver, including aggregation pipelines |
| stripe | Stripe Checkout, webhooks and refunds |
| zod | Request validation |
| helmet, cors | Security headers and CORS for the web origin |
| tsx, typescript, @types/* | Running and type checking TypeScript (dev) |

Cloudinary and Google Gemini are called through their HTTP APIs with `fetch`, so they need no extra package.

## Run locally

Needs Node.js 24.

1. `api/`: copy `.env.example` to `.env` and fill in the values. Then run `npm install`, `npm run seed:categories`, `npm run seed:listings -- <approved seller email>` and `npm run dev`.
2. `web/`: copy `.env.example` to `.env.local` and fill in the values. Then run `npm install` and `npm run dev`.

Secrets live only in environment variables: `api/.env` and `web/.env.local` are never committed. The variables are explained in [docs/architecture/environment-variables.md](docs/architecture/environment-variables.md).

## Project structure

```
web/    client: Next.js App Router, ShadCN UI, Tailwind CSS
api/    server: Express, MongoDB, BetterAuth, Stripe, Cloudinary, Gemini
docs/   requirements, design, API and planning documents
```

Full documentation starts at [docs/README.md](docs/README.md).
