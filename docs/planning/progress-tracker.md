Purpose: Track the status of every build task and daily smoke test.

# Progress tracker

> Updated with every task and committed with it. Task details: [task-breakdown.md](task-breakdown.md).

| Status | Meaning |
|---|---|
| TODO | Not started |
| DOING | In progress |
| REVIEW | Finished and waiting for the owner's commit and "done" |
| DONE | Committed by the owner |
| BLOCKED | Waiting; reason in Notes |

A task is set to REVIEW in its own commit, and to DONE at the start of the next task.

## Tasks

| # | Task | Day | Status | Notes |
|---:|---|---|---|---|
| 1 | TASK-S-09 | Dec 18 | DONE | Live; /api/health returns 200. Extra commit: `GET /` message (API-SYSTEM-02) |
| 2 | TASK-C-08 | Dec 18 | DONE | Live; home 200, unknown page 404 |
| 3 | TASK-S-10 | Dec 18 | DONE | Live; database connected |
| 4 | TASK-S-11 | Dec 18 | DONE | Vercel build failed on helmet types; fixed in an extra commit. `trust proxy` comes with TASK-S-14 |
| 5 | TASK-S-12 | Dec 18 | DONE | Live; JWKS 200, session without a cookie 401 |
| 6 | TASK-C-09 | Dec 18 | DONE | Live login, refresh, token and logout proven; R-09 closed. Extra commit: reconnect to MongoDB after a failed first connection |
| 7 | TASK-C-10 | Dec 18 | DONE | Extra commit: switched to the official ShadCN CLI. Dialog, table, toast and menu are added with it by the first task that needs them |
| 8 | TASK-C-11 | Dec 18 | DONE | Guest navbar; the profile dropdown comes with login (TASK-C-12). Links to pages not built yet open the custom 404 |
| 9 | TASK-S-13 | Dec 19 | DONE | Live; a forged token gets 401, so production reads its own JWKS |
| 10 | TASK-S-14 | Dec 19 | DONE | Live; the 11th failed login returns 429 and the real client IP is seen through the web proxy. Extra commit: count only failed logins (Q-99) |
| 11 | TASK-S-15 | Dec 19 | DONE | Proven against the real Cloudinary account. For TASK-S-20: use Cloudinary's expiring `image/download` link. Tested: it opens private PDFs without the account setting "Allow delivery of PDF and ZIP files", which stays off |
| 12 | TASK-C-12 | Dec 19 | DONE | Includes the navbar profile menu. Dashboards and `/banned` open the 404 page until TASK-C-14 |
| 13 | TASK-C-13 | Dec 19 | DONE | Also the admin menu items (Q-77 amendment). The owner's admin, buyer and seller demo accounts exist in production |
| 14 | TASK-C-14 | Dec 19 | DONE | Overviews are placeholders until TASK-C-32. Sidebar links to pages not built yet open the 404 page |
| 15 | TASK-S-16 | Dec 19 | DONE | Adds `db/indexes.ts`, which creates indexes at server start |
| 16 | TASK-S-17 | Dec 19 | DONE | Run once on production on 2026-12-18, with the owner's approval |
| 17 | TASK-C-15 | Dec 19 | DONE | Adds a `next/image` loader that lets Cloudinary resize images (`web/lib/image-loader.ts`) |
| 18 | TASK-C-16 | Dec 19 | DONE | |
| 19 | TASK-C-17 | Dec 19 | DONE | `/listings` and `/become-seller` are still linked but not built: tasks 25 and 29 |
| 20 | TASK-S-18 | Dec 20 | DONE | |
| 21 | TASK-S-19 | Dec 20 | DONE | |
| 22 | TASK-S-20 | Dec 20 | DONE | Documents are opened through an expiring link; the Cloudinary PDF setting stays off |
| 23 | TASK-S-21 | Dec 20 | DONE | Removing a listing releases its reservation. Cancelling its pending order comes with TASK-S-27, because orders do not exist yet |
| 24 | TASK-S-22 | Dec 20 | DONE | Run on `bechedaw-dev` for a local demo seller; production run done in TASK-C-23 |
| 25 | TASK-C-18 | Dec 20 | DONE | |
| 26 | TASK-C-19 | Dec 20 | DONE | Buy Now opens the 404 page until TASK-C-24. The seller's review list comes with TASK-C-28. The BDT check of TASK-S-23 is already done (Q-32) |
| 27 | TASK-C-20 | Dec 20 | DONE | Also the minimum price of Q-104 in the API. Testimonials come with TASK-C-28; `/become-seller` with TASK-C-22 |
| 28 | TASK-C-21 | Dec 20 | DONE | |
| 29 | TASK-C-22 | Dec 20 | DONE | |
| 30 | TASK-C-23 | Dec 20 | DONE | Full path proven on the live site. Production seed done: 35 approved listings, 3 pages. The ban action comes with TASK-C-30 |
| 31 | TASK-S-23 | Dec 20 | DONE | Live; `STRIPE_SECRET_KEY` is set on Vercel |
| 32 | TASK-S-24 | Dec 21 | DONE | |
| 33 | TASK-S-25 | Dec 21 | DONE | Live webhook checked with a signed event |
| 34 | TASK-S-26 | Dec 21 | DONE | |
| 35 | TASK-C-24 | Dec 21 | DONE | Extra commits for Q-107 (shorter reservation and limit after cancelled payments) and Q-108 (reservation of at most 10 minutes). "Cancel order" on the cancel page comes with TASK-C-27; "View order" opens the page of TASK-C-25 |
| 36 | TASK-C-25 | Dec 21 | DONE | Payments tab, receipt, refund and cancel come with TASK-C-27, "Leave a Review" with TASK-C-28. Approved sellers see the list at `/dashboard/seller/purchases` from TASK-C-26 |
| 37 | TASK-C-26 | Dec 21 | DONE | The payments tabs come with TASK-C-27 |
| 38 | TASK-S-27 | Dec 21 | DONE | The buttons come with TASK-C-27. The ban cleanup comes with the ban itself (TASK-S-32) |
| 39 | TASK-S-28 | Dec 21 | DONE | The buttons come with TASK-C-27, the needs-attention list on the admin page with the admin transactions page |
| 40 | TASK-S-29 | Dec 21 | DONE | The payment tabs and the receipt button come with TASK-C-27 |
| 41 | TASK-C-27 | Dec 21 | DONE | Extra commit: the receipt is a printable page instead of an .html download; OPT-03 (real PDF) stays optional. The admin decides refund requests in Manage Orders (TASK-C-30) and retries failed refunds in Transactions (TASK-C-31) |
| 42 | TASK-S-30 | Dec 21 | DONE | Orders now also tell whether they are reviewed (`isReviewed`), for the review button of TASK-C-28. Extra commit: a removed review stays in the database, so the order cannot be reviewed again (Q-111) |
| 43 | TASK-S-31 | Dec 21 | DONE | The details of a listing now also tell whether the viewer saved it (`isWishlisted`), for the wishlist button of TASK-C-29. Extra commit: deleted listings leave every wishlist, and the count equals what the page shows (Q-112) |
| 44 | TASK-C-28 | Dec 21 | DONE | The listing page shows the newest 6 reviews of the seller, without pages: a new page load would count as a view |
| 45 | TASK-C-29 | Dec 21 | DONE | The bell shows the newest 20 notifications. The unread number is loaded again on every page, not live |
| 46 | TASK-S-32 | Dec 22 | DONE | The buttons come with TASK-C-30 |
| 47 | TASK-C-30 | Dec 22 | DONE | When Stripe refuses an approved refund, the request stays approved; the retry button comes with TASK-C-31 |
| 48 | TASK-C-31 | Dec 22 | DONE | Also the "Refund requested" filter in Manage Orders, with a small API change (Q-113) |
| 49 | TASK-S-33 | Dec 22 | DONE | The stat cards and charts come with TASK-C-32 |
| 50 | TASK-C-32 | Dec 22 | DONE | Charts are plain HTML and SVG, without a chart package. Small API change: `totalSellers` also has a `total`. The monthly listing trend was already in the API since TASK-S-33 |
| 51 | TASK-S-34 | Dec 22 | DONE | Checks with the real Gemini passed on the live site, see task 52 |
| 52 | TASK-C-33 | Dec 22 | DONE | The chat is kept while changing pages, not after a reload. Real Gemini test passed: the owner asked six questions on the live site on Dec 21 (iPhone example, follow-up, alternative, off-topic in Bangla, injection, code request), and all answers were correct. Extra commit: an overloaded model is asked again twice, and the backup model is now `gemini-3.1-flash-lite` (Q-114). Extra commit: at most 30 seconds of waiting, and the browser sends the chat history instead of Google keeping it |
| 53 | TASK-S-35 | Dec 23 | DONE | Checklist of seed-data.md passed on the live site on Dec 21, with a read-only browser console check per role. Demo data made by hand: 7 orders (4 delivered, 1 shipped, 1 refunded, 1 cancelled), 4 reviews, a pending, a rejected and a banned seller (with a hidden listing), and a banned buyer |
| 54 | TASK-C-34 | Dec 23 | DONE | Every page opened locally at 360, 768 and 1280 px as guest, buyer with and without data, approved and pending seller, and admin (52 pages, 156 views): no horizontal overflow, tables turn into stacked rows on mobile, every input has a label, every image has alt text. Fixed: empty states had different looks and some had no icon; all page lists now use one `EmptyState` (icon, message, action). Keyboard use was not tested by hand |
| 55 | TASK-C-35 | Dec 23 | REVIEW | Root README added. 69 code commits touch `web/` or `api/` (35 web, 40 api), all feat/fix/chore/refactor. Only the two `.env.example` files are tracked, with empty secrets, and no keys were found in the git history. seed-data.md keeps 34: the script makes 34 approved, and production had 35 with one listing made by hand. Still open: the final run in testing-plan.md, the smoke tests of Dec 22 and Dec 23, and the design and production boxes of grading-checklist.md. Extra commit: forest green, cream and terracotta colors with Fraunces headings (Q-116); home, browse and listing details checked locally at 360 and 1280 px with no text below AA, a dashboard not yet. Extra commit: subtle motion (motion-and-interaction.md); checked locally at 360 px in headless Chrome with no layout shift, no overflow and no console errors, reduced motion included. The dashboard count-up and charts were not opened, because the local database has no demo accounts. Extra commit: home hero carousel with Swiper (Q-117); checked locally in headless Chrome at 360, 768 and 1280 px: 4:3 box, below the text up to 1023 px, no overflow, no console errors, first slide is the LCP image (preload, high priority), no layout shift from the hero, autoplay, previous/next, dots, Enter on the buttons, pause on hover and focus, and reduced motion (no autoplay, no fade). Extra commit: pause/play button in the dot bar (WCAG 2.2.2); checked at 360 px: fits the bar, toggles with Enter, stays stopped after blur, resumes after play, waits while focused even when the pointer leaves, starts as play with reduced motion, no layout shift Extra commit: Browse and category pages with a sticky left filter sidebar and a filter drawer below 1024 px (Q-118); checked locally in headless Chrome at 360, 768, 1024 and 1280 px: 1, 2, 3 and 3 cards a row with equal sizes in a row, sidebar 260 px and sticky, no Category filter on a category page, search box as wide as the results column, no overflow, no console errors; Apply and Clear all in the sidebar and the drawer, the drawer closes after Apply, and the search keeps the other filters. Extra commit: one search, filter and sort toolbar on all 11 dashboard lists, with server-side sorting from a whitelist (Q-119); `api/tests/list-sorting.mjs` 31 passed, and admin-moderation, user-management, wishlist-notifications and analytics still pass; My Orders and Manage Listings checked locally in headless Chrome at 360 and 1280 px: no overflow, sort on screen, sort applies at once and stays in the URL, status filter keeps the sort, search keeps the sort and shows the empty state, Clear resets, no console errors. Extra commit: "Ask AI" launcher pill with a one-time first-visit hint, and from 768 px a 380 × 560 px chat panel above it with no overlay, so the page stays usable (motion-and-interaction.md); checked locally as a guest in headless Chrome at 360 and 1280 px: launcher 48 × 48 px icon only at 360 and labelled at 1280, hint shows once and goes after 6 s, not on the second visit, panel full-screen at 360 and 380 × 560 px at 1280 with the page still scrolling and clickable, focus moves in, Escape closes and returns focus to the launcher, starters and disclaimer shown, no overflow, no console errors. The hero shows Start Selling (to /become-seller) next to Explore Listings for a guest; buyer, seller and admin were checked in `startSellingPath` only, because the local database has no demo accounts. Extra commit: request handlers moved from every `*.routes.ts` into a new `*.controller.ts`, with no behavior change and no service changed (backend-architecture.md); the route tables before and after are identical in method, path, middleware and handler count (92 layers); typecheck (both passes) clean; wishlist-notifications 36, user-management 38, admin-moderation 24, analytics 23, list-sorting 31 and ai-assistant 46 passed, all with 0 failed (the first ai-assistant run had 2 real-Gemini 503s, the second was clean). Extra commit: design polish (Q-120): one type scale, Fraunces with SOFT and WONK at 0 and automatic optical size, one left-aligned section header, one page container and 56/96 px section padding, home sections on cream, white, sage with dots and one dark green band, numbered How It Works steps with a line, one card shadow, a cleaner footer, and a sage page header on Browse and the category pages; checked locally in headless Chrome at 360 and 1280 px before and after on home, Browse, a listing and Categories: no overflow, no console errors, every new text pair at least 4.81:1 (muted text on the darkest dot of the sage pattern). Fraunces was compared with DM Serif Display. The dashboard overviews were changed (stat cards, titles) but not opened, because the local database has no demo accounts. Extra commit: split login and register pages (Q-121), frontend only, no business description at signup; checked locally in headless Chrome at 360, 768, 1024 and 1280 px: no overflow, green panel as a top banner below 1024 px and sticky beside the form from 1024 px, `?intent=sell` preselects Sell and shows the business name and approval note, the Log in tab keeps a safe `?next` and drops an outside URL. Submitting a real login or signup was not tested, because the local database has no demo accounts. Extra commit: visual refresh (Q-122), web only: no section eyebrows (one "AI-powered" tag left), four accent colors on the Why Choose icons, category captions, condition badges, prices and a warm hero, and the new "b-loop" logo with an Outfit `bechedaw` wordmark on navbar, footer, sidebar, receipts, the auth panel, favicon and Apple icon; three logo concepts compared at 200, 32 and 16 px and in white; build, lint and typecheck clean; home checked before and after at 360 and 1280 px, login and a listing at 1280 px, on the local production build: no overflow, every new text pair at least 4.61:1. Testimonials were not seen, because the local database has no reviews. Extra commit: colorful Buy / Sell banners on register and a welcoming banner on login (Q-123), web only, no API change: the Log in / Register tabs are gone (a link under each form instead), a Buy / Sell segmented toggle replaces the two cards, and Sell slides the form left and the terracotta banner right with Motion in 400 ms; checked locally in headless Chrome on the production build at 360, 768 and 1280 px with Buy and Sell: no overflow, no console errors, strip under the toggle below 1024 px, the form and banner swap sides from 1024 px, with reduced motion the swap is done at once, `?intent=sell` preselects Sell with the business name, and the hidden `intent` field follows the toggle; every new text pair at least 5.19:1 (white on terracotta); build, lint and typecheck clean. Submitting a real signup was not tested, because the local database has no demo accounts. Extra commit: refined b-loop logo (Q-124), web only: three finalists compared on one sheet (large, navbar, 32 and 16 px favicons, cream, dark green, one color); thicker strokes, a nearly closed bowl and a terracotta arrow tip, plus a small-size version with a lighter, shorter arrowhead for the navbar, footer, sidebar, receipts and favicon; wordmark in forest green; favicon and Apple icon on cream; checked on the local production build at real size (1280 px navbar, favicon at 16 and 32 px on light and dark tabs, Apple icon, register banner); build, lint and typecheck clean Extra commit: About and Contact pages and toasts (Q-125), web only, no API change: About with a listing photo collage, before/after story cards, accent feature cards that lift, live stats (approved listings and active categories) and a dark green call to action; Contact with a colorful details and quick-help panel, a Subject select and an animated thank-you; toasts colored by type with a time-left bar and a spring; checked locally in headless Chrome on the production build at 360 and 1280 px: no overflow, no console errors, four real photos, stats 34 and 6 from the local API, empty send shows four field errors, a valid send shows the thank-you with focus on its heading and a success toast, How refunds work opens the assistant with the question, Payments leads to `/terms#buying-and-payment`, the bar stops on hover and is gone with reduced motion; every toast text pair at least 5.82:1; build, lint and typecheck clean |
| 56 | TASK-S-36 | Extra | TODO | |
| 57 | TASK-S-37 | Extra | TODO | |

## Daily smoke test

Checklist: [testing-plan.md](testing-plan.md).

| Day | Result | Problems found |
|---|---|---|
| Dec 18 | Passed, one known exception | Home page logs eight 404s: preloaded links to pages not built yet. Fixed today: API stuck after a failed first database connection. Login and refresh were proven live earlier the same day; the API has not changed since |
| Dec 19 | Passed, one known exception | Found and fixed: the live site had no colors, because Vercel's build cache brought back an old `globals.css`. That cache is now off in `web/next.config.ts`. Known: links to `/listings`, `/become-seller` and `/categories/[slug]` give 404 until tasks 25 and 29 |
| Dec 20 | Passed | Run on Dec 19, ahead of plan. Guest pages by script; the owner checked that admin, buyer and seller stay logged in. Once, the cards of `/listings?page=3` were not there 2 seconds after a refresh; three more tries showed them in about 1 second, so probably a slow first load. A listing's details page was not opened by the script, because that counts a view |
| Dec 21 | Passed | Run on Dec 19, ahead of plan. Guest pages by script, each opened and refreshed: no errors, and private pages lead to login. The owner checked wishlist add and remove, the bell and its links, and that all three accounts stay logged in after a refresh. Payments, refunds and reviews were not repeated in this run. The script did not open a listing, because that counts a view |
| Dec 22 | Not run | |
| Dec 23 | Not run | |

## Related docs

- [roadmap.md](roadmap.md)
- [commit-plan.md](commit-plan.md)
- [testing-plan.md](testing-plan.md)
