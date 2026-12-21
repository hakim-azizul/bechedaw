Purpose: Turn the brief's "Ensure the Following Things to Get 100% Marks" list and submission/deployment conditions into a checkable list.

# Grading checklist

> Source: [`original-brief.md`](original-brief.md) §Ensure the Following Things to Get 100% Marks, §Deployment Guidelines, §What to Submit, §Challenge Requirements. Do not mark done until evidence exists; link evidence in [`traceability-matrix.md`](traceability-matrix.md).

## 100% marks list

- [x] At least 32 meaningful code commits in total across the repository (organizer-confirmed deviation from the brief's 20 client + 12 server; Q-76). Target 40+; docs-only commits do not count. Count with `git log --oneline -- web api`.
- [x] Root README includes project name, purpose, live URL, key features, test credentials for all three roles, npm packages used (listed separately for `web/` and `api/`), and states "`web/` = client (Next.js), `api/` = server (Express)".
- [x] Frontend/web configuration keys secured with environment variables (`web/.env.local`, never committed; `web/.env.example` committed).
- [x] MongoDB credentials and third-party API keys secured with environment variables (`api/.env`, never committed; `api/.env.example` committed).
- [ ] Professional design with proper color contrast, alignment, spacing, and consistency.
- [ ] Unique visual identity; not a generic design.
- [ ] Project not similar to any previous module, conceptual session, or assignment project.

## Deployment guidelines

- [ ] Server works in production without CORS, 404, or 504 errors.
- [ ] Live link works and shows no errors on landing.
- [ ] Refreshing any route does not produce an error.
- [ ] Logged-in users are not redirected to login when refreshing a private route.
- [ ] Authentication and authorization work in production for all three roles.
- [ ] Payment functionality works in the deployed environment.

## Mandatory scope

- [ ] Three roles (Admin, User, Seller) with strictly separated RBAC.
- [ ] New user registers as Buyer or Seller; seller requires admin approval before listing.
- [ ] Existing user can apply through Become a Seller.
- [ ] Listing requires admin approval before public appearance.
- [ ] Order status flow: pending, confirmed, shipped, delivered, cancelled/refunded.
- [ ] Payment status managed separately from order status.
- [ ] Review only for a delivered order, once per order.
- [ ] Admin can ban users, suspend sellers, verify accounts, manage all listings.
- [ ] Duplicate payments, duplicate reviews, and unauthorized actions prevented.
- [ ] Challenge 1: Bechedaw Assistant implemented (mandatory AI integration).
- [ ] Challenge 2: backend search, filtering, sorting, pagination with MongoDB operators.
- [ ] Challenge 3: JWT verification and role-based authorization.
- [ ] Challenge 4: aggregation pipelines for all three dashboards.

## UI / UX completeness

- [ ] Navbar: logo, Home, Browse Listings, Categories, About Us, Contact, search bar, Login/Register; profile dropdown with Dashboard, My Listings (seller), My Orders, Profile Settings, Logout; responsive hamburger.
- [ ] Footer: logo, description, quick links, About/Contact/Terms, contact + new X logo, copyright, newsletter UI only.
- [ ] All listed pages exist: Home, Browse Listings, Listing Details, Category, About Us, Contact, Login, Register, Become a Seller, three dashboards, 404, Unauthorized.
- [ ] Private pages gated by authentication and role.
- [ ] Hero, dynamic featured listings with skeleton/empty state, How It Works, Popular Categories, Why Choose, testimonials if available, CTA.
- [ ] Loading states, custom 404 and unauthorized pages, friendly API errors with home button.
- [ ] Forms validated on client and server; price cannot be manipulated.
- [ ] Toast notifications plus the five specified notification triggers.
- [ ] Responsive design for mobile/tablet/desktop; dashboard tables usable on small screens.
- [ ] Dashboard UI: responsive sidebar, consistent theme, full-width layout, charts, profile in header, consistent tables/cards, search/filter, empty/loading states, confirmation dialogs.

## Submission items

- [ ] Admin Email provided.
- [ ] Admin Password provided.
- [ ] Live Site Link provided.
- [ ] GitHub Repository (Server) provided - same monorepo URL (Q-76).
- [ ] GitHub Repository (Client) provided - same monorepo URL (Q-76).

## Related docs

- [original brief](original-brief.md)
- [functional requirements](functional-requirements.md)
- [non-functional requirements](non-functional-requirements.md)
- [deployment checklist](../planning/deployment-checklist.md)
