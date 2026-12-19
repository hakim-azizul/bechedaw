Purpose: Break the build into tasks of one commit each, with size, dependencies, requirement links and a completion test.

# Task breakdown

> One task = one commit (Q-90). Messages and `git add` paths: [commit-plan.md](commit-plan.md). Status: [progress-tracker.md](progress-tracker.md). `TASK-S` is `api/`, `TASK-C` is `web/`. Sizes are relative: S small, M medium, L large.
> "Done when" adds to the acceptance criteria of the linked requirements; it does not replace them. Every web task also includes loading, empty and error states and a mobile layout ([../design/ux-states.md](../design/ux-states.md)).

## Dec 18: Scaffolds, both apps live, auth proxy proven in production

| ID | Commit | Size | Task | Depends on | FR / NFR | API | Done when |
|---|---:|---|---|---|---|---|---|
| TASK-S-09 | #1 | S | Express scaffold with Vercel serverless entry and `/api/health` | - | NFR-OPS-03, NFR-REL-01 | API-SYSTEM-01..02 | `/api/health` returns 200 on the live API URL; `.env.example` committed |
| TASK-C-08 | #2 | S | Next.js App Router scaffold | - | NFR-OPS-03 | - | Live web URL loads without errors |
| TASK-S-10 | #3 | S | Env validation and cached MongoDB connection | TASK-S-09 | NFR-OPS-03, NFR-SEC-11 | - | API refuses to start with a missing variable; live health check reports the database as connected |
| TASK-S-11 | #4 | M | Helmet, CORS, body limits, strict validation, error envelope, 404 | TASK-S-10 | NFR-SEC-09, NFR-SEC-21, NFR-SEC-22 | - | Unknown route returns the standard 404 envelope; only the web origin gets CORS headers; no stack trace in production |
| TASK-S-12 | #5 | L | BetterAuth with MongoDB adapter, JWT plugin, register/login/logout/session routes | TASK-S-11 | FR-AUTH-08, FR-AUTH-09 | API-AUTH-01..06 | Register and login work; `users._id` is an `ObjectId`; a client-sent `role` is ignored |
| TASK-C-09 | #6 | S | Auth proxy `/api/auth/*` | TASK-C-08, TASK-S-12 | NFR-REL-02 | API-AUTH-04 | **On the live URLs:** login sets a cookie on the web domain, and the session is still valid after a refresh (R-09) |
| TASK-C-10 | #7 | M | Theme tokens, fonts and shared UI primitives | TASK-C-08 | NFR-UX-01, NFR-UX-02 | - | Colors and type match design-tokens.md; one button component with all variants |
| TASK-C-11 | #8 | M | Root layout, navbar, footer, 404 and unauthorized pages | TASK-C-10 | FR-PAGE-01, FR-PAGE-02, FR-PAGE-05, NFR-COMPAT-01, NFR-COMPAT-02, NFR-REL-05 | - | Hamburger menu works on mobile; footer uses the new X logo; unknown URL shows the custom 404 with a home button |

## Dec 19: Auth, guards, dashboard shells, categories

| ID | Commit | Size | Task | Depends on | FR / NFR | API | Done when |
|---|---:|---|---|---|---|---|---|
| TASK-S-13 | #9 | M | JWT verification, DB user resolution, role, approved-seller, ban and ownership guards | TASK-S-12 | FR-AUTH-06, FR-AUTH-07, FR-AUTH-10, NFR-SEC-02, NFR-SEC-03, NFR-SEC-06 | API-USER-01 | Missing, expired and wrong-issuer tokens return 401; a role changed in the database applies on the next request |
| TASK-S-14 | #10 | S | MongoDB-backed rate limiting | TASK-S-13 | NFR-SEC-10 | - | Repeated logins return 429 on the live API, across instances |
| TASK-S-15 | #11 | M | Profile update and signed Cloudinary uploads | TASK-S-13 | FR-AUTH-11, NFR-SEC-08 | API-USER-02, API-UPLOAD-01 | A PDF is refused as a profile image; a non-admin cannot sign a category image; `role` in a profile update is rejected |
| TASK-C-12 | #12 | M | API client, in-memory token with one refresh, login and logout, safe `next` | TASK-C-09, TASK-C-11, TASK-S-13 | FR-AUTH-03, FR-NOTIF-01, NFR-SEC-24 | API-AUTH-02..06 | Login persists after refresh; logout ends the session; an external `next` is ignored; toasts appear |
| TASK-C-13 | #13 | M | Register form with Buy/Sell choice and required profile image | TASK-C-12, TASK-S-15 | FR-AUTH-01, FR-AUTH-02, FR-AUTH-04 | API-AUTH-01, API-UPLOAD-01, API-USER-02 | No submit without a valid image file; a failed upload keeps the account and links to the profile page (Q-91) |
| TASK-C-14 | #14 | L | Server route guards, banned page and the three dashboard shells | TASK-C-12 | FR-PAGE-06, FR-ADMIN-01, FR-SELLER-06, NFR-SEC-23 | API-AUTH-04 | Every role lands and redirects as the sitemap routing matrix says, also after a hard refresh in production |
| TASK-S-16 | #15 | M | Category CRUD | TASK-S-13 | FR-LIST-07 | API-CATEGORY-01..05 | Non-admin writes return 403; deleting a category with listings returns 409 |
| TASK-S-17 | #16 | S | Seed script: categories | TASK-S-16 | FR-LIST-07 | - | Categories show on the live site; running the script twice creates no duplicates |
| TASK-C-15 | #17 | M | Admin Manage Categories and public categories index | TASK-C-14, TASK-S-16 | FR-ADMIN-05 | API-CATEGORY-01, API-CATEGORY-03..05 | Admin creates, edits and deletes with an image; a blocked delete shows a clear message |
| TASK-C-16 | #18 | S | User, seller and admin profile pages | TASK-C-14, TASK-S-15 | FR-AUTH-11, NFR-PERF-03 | API-USER-01, API-USER-02 | Name, image, phone, address and business fields save and survive a refresh |
| TASK-C-17 | #19 | S | About, Contact and Terms pages | TASK-C-11 | FR-PAGE-04, NFR-UX-02 | - | All navbar and footer links resolve; the contact form is UI only |

## Dec 20: Listings, search, seller applications, moderation, Stripe BDT check

| ID | Commit | Size | Task | Depends on | FR / NFR | API | Done when |
|---|---:|---|---|---|---|---|---|
| TASK-S-18 | #20 | M | Listing create, edit, delete, My Listings, with indexes | TASK-S-16 | FR-LIST-02, FR-LIST-03, FR-LIST-04, FR-LIST-11, FR-LIST-12 | API-LISTING-04..07 | Pending seller gets 403; a content edit returns the listing to pending; price is frozen while reserved |
| TASK-S-19 | #21 | L | Public search, filters, sorting, pagination, featured, detail with view count and seller trust score | TASK-S-18 | FR-LIST-01, FR-LIST-05, FR-REVIEW-05, FR-SEARCH-01..06, NFR-SEC-13, NFR-PERF-01, NFR-PERF-04 | API-LISTING-01..03 | Every filter and sort runs in MongoDB; regex characters are treated as plain text; hidden listings return 404; detail returns the trust score |
| TASK-S-20 | #22 | L | Seller applications, approval, promotion, NID access, notification writer | TASK-S-15 | FR-SELLER-03, FR-SELLER-04, FR-SELLER-05, FR-SELLER-08, FR-SELLER-09, FR-SELLER-10, FR-NOTIF-03 | API-SELLERAPP-01..07, API-ADMIN-02, API-UPLOAD-02, API-USER-07 | Approval without a document returns 409; approval updates application, user and notification in one transaction |
| TASK-S-21 | #23 | M | Listing moderation and admin listing search | TASK-S-18, TASK-S-20 | FR-LIST-08, FR-NOTIF-02 | API-LISTING-08..11, API-ADMIN-05 | Approve, reject, feature and remove work for admins only and notify the seller |
| TASK-S-22 | #24 | S | Seed script: 25+ approved listings for the owner's seller account (Q-96); run on the local database | TASK-S-19 | FR-SEARCH-04 | - | It refuses a seller who is not approved; running it twice creates no duplicates. Production run: in TASK-C-23, after the seller is approved there |
| TASK-C-18 | #25 | L | Browse page and category page with shared listing card | TASK-C-15, TASK-S-19 | FR-LIST-09, NFR-UX-03, NFR-UX-06 | API-LISTING-01, API-CATEGORY-02 | Filters, sort and page live in the URL and survive a refresh; cards have equal height |
| TASK-C-19 | #26 | M | Listing detail page | TASK-C-18 | NFR-SEC-07 | API-LISTING-03 | Seller trust score (average and count) is shown; sold shows a badge without Buy Now; the owner sees a preview banner on a pending listing |
| TASK-C-20 | #27 | M | Home page | TASK-C-18 | FR-PAGE-03, FR-LIST-06, NFR-UX-04 | API-LISTING-02, API-CATEGORY-01 | All sections of home-page-spec.md except testimonials, with skeleton and empty states |
| TASK-C-21 | #28 | M | My Listings, create and edit forms | TASK-C-14, TASK-S-18 | NFR-UX-05 | API-LISTING-04..07, API-UPLOAD-01 | Create with images ends as pending; delete asks for confirmation |
| TASK-C-22 | #29 | M | Become a Seller form, public info page and seller status page | TASK-C-14, TASK-S-20 | FR-SELLER-01, FR-SELLER-02 | API-SELLERAPP-01..03, API-SELLERAPP-07 | A buyer applies and a pending seller uploads a document; both see the current status |
| TASK-C-23 | #30 | L | Admin Manage Sellers and Manage Listings | TASK-C-14, TASK-S-20, TASK-S-21 | FR-ADMIN-04 | API-ADMIN-02, API-ADMIN-05, API-SELLERAPP-04..06, API-LISTING-08..11, API-UPLOAD-02 | Full path on the live site: apply, approve, create a listing, approve it, see it in Browse. Then the owner's demo seller is approved and TASK-S-22's script runs in production: Browse shows at least two pages |
| TASK-S-23 | #31 | S | Stripe client, money helper, BDT check | TASK-S-11 | FR-PAY-05 | - | A BDT test payment succeeds with the owner's test keys, or USD is set; Q-32 is then closed |

## Dec 21: Checkout, payment, orders, refunds, reviews, wishlist, notifications

| ID | Commit | Size | Task | Depends on | FR / NFR | API | Done when |
|---|---:|---|---|---|---|---|---|
| TASK-S-24 | #32 | L | Checkout: atomic reservation, order snapshot, Stripe session | TASK-S-19, TASK-S-23 | FR-ORDER-01, FR-ORDER-02, FR-ORDER-10, FR-ORDER-11, FR-ORDER-15, FR-PAY-01, FR-PAY-04, NFR-SEC-01, NFR-SEC-18, NFR-SEC-19 | API-ORDER-01 | Two buyers at once: one gets a session, the other 409; a sent price is rejected; an expired reservation frees the listing |
| TASK-S-25 | #33 | L | Callback and webhook confirmation | TASK-S-24 | FR-PAY-02, FR-PAY-03, FR-PAY-08, FR-PAY-09, FR-PAY-12, FR-PAY-13, FR-NOTIF-04, FR-NOTIF-05, FR-NOTIF-08, NFR-SEC-04, NFR-SEC-14, NFR-SEC-15, NFR-SEC-16, NFR-SEC-20 | API-PAYMENT-02, API-PAYMENT-03 | Callback and webhook together confirm an order once; a wrong signature returns 400 |
| TASK-S-26 | #34 | M | Order lists, detail, shipped and delivered | TASK-S-25 | FR-ORDER-03, FR-ORDER-04, FR-ORDER-05, FR-ORDER-06 | API-ORDER-02, API-ORDER-03, API-ORDER-05, API-ORDER-06, API-ORDER-08, API-ORDER-10 | Another user's order returns 404; delivered before shipped returns 409; the timeline records each change |
| TASK-C-24 | #35 | M | Checkout and payment result pages | TASK-C-19, TASK-S-26 | NFR-REL-04, NFR-REL-06 | API-ORDER-01, API-ORDER-03, API-ORDER-12 | A test-card payment completes on the live site and the result page shows the real status; the cancel page shows the time left and "Try again" reopens the same payment page (Q-105, Q-107) |
| TASK-C-25 | #36 | L | My Orders, order details and timeline | TASK-C-24, TASK-S-26 | FR-NOTIF-06 | API-ORDER-02, API-ORDER-03, API-ORDER-06 | Buyer marks a shipped order as delivered after a confirmation dialog |
| TASK-C-26 | #37 | M | My Sales and My Purchases | TASK-C-25 | - | API-ORDER-05, API-ORDER-06, API-ORDER-08 | Seller ships an order; unpaid orders are not listed |
| TASK-S-27 | #38 | M | Cancel, retry payment, session cleanup | TASK-S-25 | FR-ORDER-07, FR-PAY-11, FR-PAY-14, FR-ADMIN-11 | API-ORDER-04, API-PAYMENT-01 | Cancel frees the listing; retry opens the new session before expiring the old; removing a listing cancels its pending order |
| TASK-S-28 | #39 | L | Refund request, decision, Stripe refund, retry | TASK-S-27 | FR-ORDER-08, FR-ORDER-12, FR-ORDER-13, FR-ORDER-14, FR-PAY-07, FR-PAY-10, FR-ADMIN-12, NFR-SEC-17 | API-ORDER-07, API-ORDER-11, API-PAYMENT-07, API-ADMIN-04 | Status becomes refunded only after Stripe confirms; a failed refund appears in the needs-attention list and can be retried |
| TASK-S-29 | #40 | S | Payment history, transactions, receipt | TASK-S-26 | FR-ADMIN-07 | API-PAYMENT-05, API-ORDER-09, API-ADMIN-03 | Each role sees only its own payments; a receipt exists only for paid orders |
| TASK-C-27 | #41 | M | Payment tabs, receipt, cancel, retry and refund actions | TASK-C-26, TASK-S-28, TASK-S-29 | FR-PAY-06, FR-ORDER-09 | API-PAYMENT-01, API-PAYMENT-05, API-ORDER-04, API-ORDER-07, API-ORDER-09 | Each action shows only in the order states that allow it; cancel asks for confirmation |
| TASK-S-30 | #42 | M | Reviews, testimonials, trust score | TASK-S-26 | FR-REVIEW-01, FR-REVIEW-02, FR-REVIEW-04, FR-REVIEW-05, NFR-SEC-05 | API-REVIEW-01..06 | A second review of an order and a review before delivery both return 409 |
| TASK-S-31 | #43 | S | Wishlist and notification inbox | TASK-S-20 | - | API-WISHLIST-01..03, API-NOTIF-01..04 | A user cannot read or mark another user's notification |
| TASK-C-28 | #44 | M | Review form, My Reviews, trust score, home testimonials | TASK-C-25, TASK-S-30 | FR-REVIEW-03, FR-REVIEW-06 | API-REVIEW-01..03, API-REVIEW-06 | Review appears once per delivered order; testimonials hide when there are none |
| TASK-C-29 | #45 | M | Wishlist page, wishlist button, notification bell | TASK-C-19, TASK-S-31 | FR-LIST-10, FR-NOTIF-07 | API-WISHLIST-01..03, API-NOTIF-01..04 | Unread count updates after reading; wishlist survives a refresh |

## Dec 22: Admin pages, analytics, AI assistant

| ID | Commit | Size | Task | Depends on | FR / NFR | API | Done when |
|---|---:|---|---|---|---|---|---|
| TASK-S-32 | #46 | M | User management, ban and unban propagation | TASK-S-27 | FR-SELLER-07, FR-ADMIN-02, FR-ADMIN-03, FR-ADMIN-10, FR-ADMIN-13 | API-USER-03..06 | A ban hides listings, cancels pending orders and ends sessions; an admin cannot be banned |
| TASK-C-30 | #47 | L | Admin Manage Users and Manage Orders; ban action in Manage Sellers | TASK-C-23, TASK-C-27, TASK-S-32 | FR-ADMIN-06 | API-USER-03..07, API-ORDER-10, API-ORDER-11 | Search, ban, promote and refund decisions work from the UI with confirmation dialogs |
| TASK-C-31 | #48 | M | Admin Transactions and Manage Reviews | TASK-C-30, TASK-S-30 | FR-ADMIN-08 | API-ADMIN-03, API-ADMIN-04, API-PAYMENT-07, API-REVIEW-04, API-REVIEW-05 | Needs-attention refunds can be retried; removing a review asks for confirmation |
| TASK-S-33 | #49 | L | Aggregation pipelines for the three dashboards | TASK-S-28, TASK-S-30 | FR-ANALYTICS-01..09, FR-ADMIN-09, NFR-PERF-02 | API-ANALYTICS-01..04, API-ANALYTICS-06, API-ANALYTICS-07 | Totals match a manual count of the data; trends cover the latest 12 months; unpaid orders are excluded |
| TASK-C-32 | #50 | L | Overview pages with stat cards and charts | TASK-C-14, TASK-S-33 | NFR-PERF-03 | API-ANALYTICS-01..04, API-ANALYTICS-06, API-ANALYTICS-07 | Each overview shows every widget of dashboards-spec.md with loading and empty states |
| TASK-S-34 | #51 | M | Gemini assistant backend | TASK-S-19 | FR-AI-02, FR-AI-03, FR-AI-04, FR-AI-05, FR-AI-07, NFR-SEC-12 | API-AI-01, API-AI-02 | "Used iPhone under 30,000 BDT in Dhaka" returns only real approved listings; a provider failure returns 502, not 504 |
| TASK-C-33 | #52 | M | Assistant chat UI | TASK-C-18, TASK-S-34 | FR-AI-01, FR-AI-06 | API-AI-01, API-AI-02 | Works for guests and users; shows loading, errors with retry, and links to real listings |

## Dec 23: Demo data check, production test of all roles, README, submit

| ID | Commit | Size | Task | Depends on | FR / NFR | API | Done when |
|---|---:|---|---|---|---|---|---|
| TASK-S-35 | #53 | M | Demo orders, payments and reviews made by hand on the live site with the owner's accounts (Q-96) | TASK-S-33 | NFR-REL-03 | - | seed-data.md checklist passes on the production database |
| TASK-C-34 | #54 | M | Responsive, accessibility and empty-state pass over all pages | TASK-C-33 | NFR-COMPAT-01, NFR-UX-02, NFR-UX-06 | - | No broken layout at 360, 768 and 1280 px; tables remain usable on mobile |
| TASK-C-35 | #55 | S | Root README and submission | TASK-C-34, TASK-S-35 | NFR-OPS-01, NFR-OPS-02, NFR-OPS-04 | - | README matches the grading checklist; all of testing-plan.md passes in production |

## Extras (Q-88, only if Dec 22 finishes early)

| ID | Commit | Size | Task | Depends on | FR / NFR | API | Done when |
|---|---:|---|---|---|---|---|---|
| TASK-S-36 | #56 | S | OPT-03 PDF receipt | TASK-S-29 | - | API-ORDER-09 | A paid order downloads a readable PDF |
| TASK-S-37 | #57 | S | OPT-02 price-drop notification | TASK-S-31 | - | API-LISTING-05 | Lowering a price notifies users who saved the listing, once; raising it does not |

Behavior and the docs to update first: [../requirements/optional-features.md](../requirements/optional-features.md).

## Not scheduled

| Requirement | Reason |
|---|---|
| FR-AUTH-05 | Deferred; optional in the brief (Q-38) |

## Task groups

The original 15 IDs remain as groups and are not worked on directly.

| ID | Area | Group | Tasks |
|---|---|---|---|
| TASK-S-01 | api | Setup | TASK-S-09, TASK-S-10 |
| TASK-S-02 | api | Core middleware | TASK-S-11, TASK-S-14 |
| TASK-S-03 | api | Auth and guards | TASK-S-12, TASK-S-13 |
| TASK-S-04 | api | Categories and listings | TASK-S-16, TASK-S-18, TASK-S-19, TASK-S-21 |
| TASK-S-05 | api | Seller applications and bans | TASK-S-20, TASK-S-32 |
| TASK-S-06 | api | Orders and payments | TASK-S-23, TASK-S-24, TASK-S-25, TASK-S-26, TASK-S-27, TASK-S-28, TASK-S-29 |
| TASK-S-07 | api | Profile, uploads, engagement, analytics, AI | TASK-S-15, TASK-S-30, TASK-S-31, TASK-S-33, TASK-S-34 |
| TASK-S-08 | api | Seed data | TASK-S-17, TASK-S-22, TASK-S-35 |
| TASK-C-01 | web | Setup, theme, layout, static pages | TASK-C-08, TASK-C-10, TASK-C-11, TASK-C-17 |
| TASK-C-02 | web | Auth pages, guards, shells, profile | TASK-C-09, TASK-C-12, TASK-C-13, TASK-C-14, TASK-C-16 |
| TASK-C-03 | web | Home, categories, browse, detail | TASK-C-15, TASK-C-18, TASK-C-19, TASK-C-20 |
| TASK-C-04 | web | Seller application and listing pages | TASK-C-21, TASK-C-22 |
| TASK-C-05 | web | Checkout, orders, sales, payments | TASK-C-24, TASK-C-25, TASK-C-26, TASK-C-27 |
| TASK-C-06 | web | Engagement and admin pages | TASK-C-23, TASK-C-28, TASK-C-29, TASK-C-30, TASK-C-31 |
| TASK-C-07 | web | Charts, AI chat, polish, README | TASK-C-32, TASK-C-33, TASK-C-34, TASK-C-35 |

## Related docs

- [roadmap.md](roadmap.md)
- [commit-plan.md](commit-plan.md)
- [../api/endpoints-index.md](../api/endpoints-index.md)
