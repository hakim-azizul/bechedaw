Purpose: Register every gap, contradiction, and decision found in the authoritative brief, with a stable `Q-NN` ID, source, options, recommendation, status, and logged assumption for downstream cross-references.

# Open questions & assumptions

> Input: [`../requirements/original-brief.md`](../requirements/original-brief.md) — read-only, never modified.
> Decisions: Q-01–Q-31, Q-33–Q-37, and Q-39–Q-67 are `Status: ACCEPTED` and binding. Q-32 is `Status: OPEN` pending Stripe BDT verification. Q-38 is `Status: DEFERRED` (Google login not in v1). An `> ASSUMPTION:` line is logged for every entry, including extensions beyond the brief.

## Status legend

| Status | Meaning |
|---|---|
| `OPEN` | Owner decision or verification pending; recommendation is not yet binding (Q-32 only). |
| `ACCEPTED` | Owner confirmed; downstream docs may state it as fact. |
| `DEFERRED` | Not in v1; may be revisited later (Q-38 only). |

## Index

| ID | Gap / contradiction | Source | Status |
|---|---|---|---|
| Q-01 | Brief says 8 collections but numbers 1–6 then 8 | Brief §Data Design | ACCEPTED |
| Q-02 | User dashboard skips D; admin dashboard skips H | Brief §Dashboard Layout | ACCEPTED |
| Q-03 | "completed" vs `delivered` | Brief §Example Workflow | ACCEPTED |
| Q-04 | `approved` vs `active` in listing status | Brief §Data Design / Dashboards | ACCEPTED |
| Q-05 | Register-as-Seller vs Become-a-Seller divergence (rejection paths added) | Brief §Authentication | ACCEPTED |
| Q-06 | Two buyers, one quantity (lazy expiry added) | Derived from Buy Now flow | ACCEPTED |
| Q-07 | Rejected / banned / suspended seller handling | Brief §Admin Dashboard | ACCEPTED |
| Q-08 | Refund flow undefined (`refundRequest` subdocument added) | Brief §Payment Requirements | ACCEPTED |
| Q-09 | Seller trust score undefined | Brief §Project Overview | ACCEPTED |
| Q-10 | Shipping fee / price snapshot undefined | Brief §Payment Requirements | ACCEPTED |
| Q-11 | NID/document storage undefined | Brief §Become a Seller | ACCEPTED |
| Q-12 | Role/`sellerStatus` propagation to Express | Brief §Challenge 3 | ACCEPTED |
| Q-13 | Gateway and UI library choice pinned to Stripe + ShadCN | Brief §Tech Stack | ACCEPTED |
| Q-14 | Order created before or after payment | Brief §Example Workflow vs §Payment Workflow | ACCEPTED |
| Q-15 | Order "Paid status" absent from `orders.status` enum | Brief §Example Workflow | ACCEPTED |
| Q-16 | Buyer and seller both mark delivered (`deliveredBy` + timeline added) | Brief §User/Seller Dashboards | ACCEPTED |
| Q-17 | Admin promotion semantics | Brief §Registration Flow / Manage Users | ACCEPTED |
| Q-18 | "Suspend" vs "ban" — only `isBanned` exists (extension fields added) | Brief §Manage Sellers / Important Notes | ACCEPTED |
| Q-19 | "verify accounts" undefined | Brief §Important Notes | ACCEPTED |
| Q-20 | Testimonials have no data source | Brief §Home Page | ACCEPTED |
| Q-21 | `payments.method` and callback route (CHANGED: backend callback primary) | Brief §Data Design / Payment Workflow | ACCEPTED |
| Q-22 | Editing a listing with confirmed orders | Brief §Seller Dashboard D | ACCEPTED |
| Q-23 | Dashboard stat windows and limits undefined | Brief §Dashboards | ACCEPTED |
| Q-24 | Receipt download optional vs required | Brief §User Dashboard B and C | ACCEPTED |
| Q-25 | `isFeatured` controlled by admin or seller | Brief §Manage Listings / Optional Requirements | ACCEPTED |
| Q-26 | Checkout page route missing from page list | Brief §Payment Workflow / Layout & Pages | ACCEPTED |
| Q-27 | Terms page linked in footer but not in page list | Brief §Footer / Layout & Pages | ACCEPTED |
| Q-28 | Language: TypeScript on client and server | Brief §Tech Stack | ACCEPTED |
| Q-29 | BetterAuth storage model and password location | Brief §Authentication / §Data Design | ACCEPTED |
| Q-30 | Registration role security (client intent only) | Brief §Authentication / §Challenge 3 | ACCEPTED |
| Q-31 | Become a Seller public page vs dashboard route | Brief §Layout & Pages / §User Dashboard F | ACCEPTED |
| Q-32 | Currency: BDT vs USD and minor-unit conversion | Brief §AI example / §Payment Integration | OPEN |
| Q-33 | Contact page behavior | Brief §Main Layout & Pages | ACCEPTED |
| Q-34 | Notifications UI (bell + unread count) | Brief §Navbar / §Notifications | ACCEPTED |
| Q-35 | `refundRequest.status` value set undefined | Q-08 / state-machines.md | ACCEPTED |
| Q-36 | Meaning of "Remove inappropriate listings" | Brief §Manage Listings | ACCEPTED |
| Q-37 | Pending seller buyer capabilities | Q-05 / roles-and-permissions.md | ACCEPTED |
| Q-38 | Google social login in v1 | Brief §Login | DEFERRED |
| Q-39 | Stripe session and reservation timing; stale pending orders | Q-06 / Q-21 | ACCEPTED |
| Q-40 | DB-authoritative authorization in Express | Q-12 / Challenge 3 | ACCEPTED |
| Q-41 | Refund after seller-marked delivery | Q-08 / Q-16 | ACCEPTED |
| Q-42 | Refund-request state machine and refund success gate | Q-08 | ACCEPTED |
| Q-43 | Payment attempts, terminal `failed`, `orders.paymentStatus` | Q-21 / Brief §Payments | ACCEPTED |
| Q-44 | Application document guard and Incomplete badge | Q-05 | ACCEPTED |
| Q-45 | Checkout preconditions (own listing, reservation, ban) | Brief §Buy Now / Q-06 | ACCEPTED |
| Q-46 | Soft-delete listings and read-only `sold` | Brief §My Listings / Q-10 | ACCEPTED |
| Q-47 | Re-moderation on listing edit; `rejectionReason` | Q-22 / Brief §Edit Listing | ACCEPTED |
| Q-48 | Admin ban/demotion protection | Brief §Important Notes | ACCEPTED |
| Q-49 | Submit/approve/promote guards and atomicity | Q-05 / Q-17 / Q-44 | ACCEPTED |
| Q-50 | Stripe session expiry on cancel; purchasability re-check | Q-39 / Q-21 | ACCEPTED |
| Q-51 | Admin removal / seller ban cancels reservations | Q-51 derived from Q-07 | ACCEPTED |
| Q-52 | Listing state after refund depends on order stage | Q-08 / Q-46 | ACCEPTED |
| Q-53 | Refund request freezes ship/deliver | Q-08 | ACCEPTED |
| Q-54 | Attach-document transition for pending applications | Q-44 / Q-49 | ACCEPTED |
| Q-55 | `orders.paymentStatus` only changes on terminal outcomes | Q-43 | ACCEPTED |
| Q-56 | Retry extends or re-acquires reservation | Q-39 / Q-43 | ACCEPTED |
| Q-57 | Search via escaped case-insensitive `$regex`, not `$text` | Brief Challenge 2 | ACCEPTED |
| Q-58 | Notification trigger timing and refund type | Brief §Notifications | ACCEPTED |
| Q-59 | Callback amount/currency verification and order lookup | Q-21 / Q-57 | ACCEPTED |
| Q-60 | Payment row lifecycle and conditional confirmation | Q-43 / Q-50 | ACCEPTED |
| Q-61 | Refund idempotency, failures, and retry handling | Q-42 / Q-52 | ACCEPTED |
| Q-62 | Session TTL constant and compensation on failure | Q-39 / Q-50 | ACCEPTED |
| Q-63 | One pending order per listing and reuse | Q-06 / Q-43 | ACCEPTED |
| Q-64 | Purchasability re-check without time guard | Q-50 / Q-64 | ACCEPTED |
| Q-65 | Cancel/lazy-cancel race with Stripe session status | Q-50 / Q-65 | ACCEPTED |
| Q-66 | External calls outside DB transactions | Q-49 / Q-51 | ACCEPTED |
| Q-67 | API hardening (validation, JWT, CORS, ownership, error chain) | Brief Challenge 3 / Q-40 | ACCEPTED |

## Detail

| ID | Source | Question | Options | Recommendation | Status |
|---|---|---|---|---|---|
| Q-01 | Brief §Data Design | Brief states "The platform will use 8 MongoDB collections" but lists 1–6 and then 8; item 7 is absent. | (a) `notifications` as #7; (b) `wishlist` as #7; (c) renumber `sellerApplications` to 7. | (a) Add `notifications` as collection #7 — required by the Notifications section. `wishlist` stays embedded as `users.wishlist` (the brief lists it as a user field). | ACCEPTED |
| Q-02 | Brief §Dashboard Layout | Dashboard lettering skips D for User and H for Admin. What occupies them? | (a) Add user D = wishlist, admin H = none; (b) ignore the letters. | (a) User D = Wishlist at `/dashboard/user/wishlist`; Admin H = no extra page — seller applications stay inside Manage Sellers (section C). | ACCEPTED |
| Q-03 | Brief §Example Workflow | "Once received, the buyer marks the order as completed" but the order status enum has no `completed`. | (a) Add `completed`; (b) use `delivered`. | (b) Use `delivered` everywhere; `completed` is prose synonym only, never a stored value. | ACCEPTED |
| Q-04 | Brief §Data Design / Dashboards | `listings.status` contains both `approved` and `active`; dashboards count "active, pending, sold". | (a) `approved` is public-visible, `active` is a reporting alias; (b) `active` is public-visible; (c) store both. | (a) Store `approved` as the public-visible state; "active" in dashboard stats = `approved` and not sold. Keep `active` in the enum because the brief lists it, but never assign it as a stored transition target. | ACCEPTED |
| Q-05 | Brief §Authentication | Register-as-Seller sets `role=seller` + `sellerStatus=pending`; Become-a-Seller keeps `role=user` until approval. | (a) Two separate queues; (b) one `sellerApplications` queue for both paths. | (b) Both paths create a `sellerApplications` record with `status=pending` so admin has one queue. Register-as-Seller collects `businessName` at signup, creates the application with `nidOrDocument=null`, and uploads the document on the pending status page before review (Q-44). On rejection, Register-as-Seller keeps `role=seller` + `sellerStatus=rejected`; Become-a-Seller keeps `role=user`. Both may re-apply with a new `sellerApplications` record. | ACCEPTED |
| Q-06 | Derived from Buy Now flow | A single-quantity listing can be clicked Buy Now by two buyers. | (a) Last payment wins; (b) atomic reservation. | (b) Creating the order/checkout atomically reserves the listing (`reservedBy`, `reservedUntil`) via conditional `findOneAndUpdate`. Listing becomes `sold` only after server-verified payment. Expiry is lazy: a listing with `reservedUntil < now` is treated as free; no cron job. Timing, early webhook release, and stale-pending cleanup are set by Q-39. `reservedBy`/`reservedUntil` are extensions beyond the brief. | ACCEPTED |
| Q-07 | Brief §Admin Dashboard | What happens to rejected sellers and banned/suspended sellers? | (a) Delete their data; (b) re-apply and hide listings. | (b) Rejected sellers can re-apply with a new `sellerApplications` record. Suspended/banned sellers' listings are hidden from public (not deleted); in-flight orders stay visible to admin. | ACCEPTED |
| Q-08 | Brief §Payment Requirements | Refund flow is undefined beyond `refunded` status values. | (a) Admin-only manual refund; (b) buyer request → admin decision → gateway refund. | (b) Buyer requests a refund on a paid order; admin approves or rejects via the refund-request state machine (Q-42). Add a `refundRequest { status, reason, requestedAt, decidedAt }` subdocument on `orders` (extension beyond the brief). Eligibility is before `delivered`, plus the seller-delivered 3-day window in Q-41. Order and payment become `refunded` only after Stripe refund succeeds; listing returns to `approved` after success. | ACCEPTED |
| Q-09 | Brief §Project Overview | "rating-based seller trust scores" has no formula or field. | (a) Stored `trustScore` field; (b) computed aggregation. | (b) Average rating (1 decimal) plus review count, computed via aggregation, not stored. | ACCEPTED |
| Q-10 | Brief §Payment Requirements | Shipping fee and price-at-purchase are unspecified. | (a) Separate shipping fee + live price lookup; (b) no shipping fee, snapshot fields. | (b) No separate shipping fee in v1; `amount` = listing price. Snapshot `title`, `price`, `image`, `sellerName` into the order so deleting a listing never breaks history. | ACCEPTED |
| Q-11 | Brief §Become a Seller | NID/document upload storage is unspecified. | (a) Local disk; (b) object storage with public/private split. | (b) Cloudinary (or similar): listing images public; NID documents private/restricted. Allowed `jpg`, `png`, `pdf`, max 5 MB, validated on server. | ACCEPTED |
| Q-12 | Brief §Challenge 3 | How do role and `sellerStatus` reach Express middleware? | (a) Everything in JWT; (b) minimal JWT + DB lookup. | (b) JWT carries `sub` and a short-lived `role` used only as a frontend routing hint. Express reads `role`, `sellerStatus`, and `isBanned` from the DB by JWT `sub` on every protected request and authorizes from DB values only (Q-40). | ACCEPTED |
| Q-13 | Brief §Tech Stack | Gateway and component library not pinned to one choice. | (a) Stripe + ShadCN; (b) SSLCommerz + HeroUI/DaisyUI. | (a) Stripe Checkout in test mode and ShadCN UI. | ACCEPTED |
| Q-14 | Brief §Example Workflow vs §Payment Workflow | "The backend verifies the payment and creates an order with Paid status" vs "The related order is updated with paymentStatus: paid and status: confirmed" vs "Customers must not be able to initiate payment for cancelled or invalid orders." | (a) Create order after verified payment; (b) create order at Buy Now/checkout with `status=pending`, `paymentStatus=unpaid`, then update. | (b) An order must exist before payment (`payments.orderId`, cancellation rule, reservation in Q-06). Read the workflow phrase as the order reaching Paid status after verification. | ACCEPTED |
| Q-15 | Brief §Example Workflow | Example workflow says an order is created "with Paid status", but `orders.status` = `pending \| confirmed \| shipped \| delivered \| cancelled \| refunded` has no `paid`; `paid` exists only in `paymentStatus`. | (a) Add `paid` to `orders.status`; (b) treat "Paid" as `paymentStatus=paid` with `status=confirmed`. | (b) Do not add an enum value absent from the brief; use `paymentStatus=paid` and `status=confirmed` per the Payment Workflow. | ACCEPTED |
| Q-16 | Brief §User/Seller Dashboards | User Dashboard says "Allow marking orders as delivered once received" and `Show a "Mark as Delivered" action after the seller ships the item.`, while Seller Dashboard E says "Allow marking orders as shipped and delivered". | (a) Buyer only; (b) seller only; (c) both roles. | (c) Seller marks `shipped` and may also mark `delivered` as fulfillment confirmation; buyer marks `delivered` as receipt confirmation. Either path sets `status=delivered`; review eligibility requires `status=delivered` and reviewer = buyer. Add `deliveredBy: buyer \| seller` on `orders` (extension beyond the brief) plus a timeline entry for each status change. | ACCEPTED |
| Q-17 | Brief §Registration Flow / Manage Users | "Admin can also promote any existing user to seller at any time" / "Promote a user to seller" — is an application created? | (a) Direct role update, no application; (b) create an approved `sellerApplications` record for audit. | (b) Set `role=seller`, `sellerStatus=approved` and create an approved application with `reviewedBy` = admin and `reviewedAt` = now, keeping one auditable queue. | ACCEPTED |
| Q-18 | Brief §Manage Sellers / Important Notes | Manage Sellers says "Suspend or ban approved sellers"; Important Notes says "ban users, suspend sellers"; `users` has only `isBanned`. | (a) One `isBanned` flag for both; (b) add `isSuspended`. | (a) Single `isBanned` flag covers both states; optional extension fields `banReason` and `bannedAt` record why and when. Justification: the brief defines no `isSuspended` field. | ACCEPTED |
| Q-19 | Brief §Important Notes | Important Notes require the admin to "verify accounts", but no artifact or field is defined. | (a) Means seller application approval + listing moderation; (b) add a `verified` flag. | (a) Treat as approving/rejecting `sellerApplications` and moderating listings; no new field. | ACCEPTED |
| Q-20 | Brief §Home Page | "Display customer testimonials dynamically if available" — no testimonials collection or field exists. | (a) Derive from reviews; (b) new collection; (c) omit. | (a) Derive testimonials from `reviews` with `rating >= 4`; hide the section when none exist. | ACCEPTED |
| Q-21 | Brief §Data Design / Payment Workflow | `payments.method` has no value list; the "backend callback route" has no path. CHANGED: Stripe `success_url` must point to the backend, not a frontend page. | (a) Frontend return page as `success_url` with webhook only; (b) backend callback as `success_url` with webhook as safety net. | (b) Stripe `success_url` points to backend route `GET /api/payments/callback?session_id=...` (matches "the gateway returns to the backend callback route"). Backend verifies the session with the Stripe API server-side, updates `payments` and `orders`, then redirects to the frontend success page. `POST /api/payments/webhook` is a secondary safety net. Both paths are idempotent. `payments.method` = `stripe`. | ACCEPTED |
| Q-22 | Brief §Seller Dashboard D | "Handle listings with existing confirmed orders carefully" is unspecified. | (a) Allow full edits, orders use snapshots; (b) freeze price/title/images once ordered; (c) block edits. | (a)+(b) Orders always use the Q-10 snapshot; price is frozen while a reservation or confirmed order exists, other fields remain editable. | ACCEPTED |
| Q-23 | Brief §Dashboards | "Recent Orders", "Recent Reviews", "Pending Shipments", "Monthly listing and order trends" have no window or limits. | (a) Define fixed windows; (b) implementation-defined. | (a) Recent = latest 5; Pending Shipments = `orders.status=confirmed` (paid, not yet shipped); trends = last 12 months. | ACCEPTED |
| Q-24 | Brief §User Dashboard B and C | "Allow downloading a payment receipt (optional)" vs "Show a download receipt button for paid orders". | (a) Implement for paid orders; (b) omit in v1. | (a) Implement downloadable receipt for paid orders; treat as tied to the optional PDF feature but keep the button. | ACCEPTED |
| Q-25 | Brief §Manage Listings / Optional Requirements | Admin can "Feature or unfeature listings"; optional feature says "Sellers can promote a listing for higher visibility." | (a) Admin-only `isFeatured`; (b) seller request → admin approval. | (a) `isFeatured` is admin-controlled in v1; seller promotion is an unmarked optional extra, not scored. | ACCEPTED |
| Q-26 | Brief §Payment Workflow / Layout & Pages | "The buyer is redirected to the checkout page" but no checkout route appears in Layout & Pages. | (a) Add `/checkout/[listingId]`; (b) modal on listing detail. | (a) Add protected route `/checkout/[listingId]` for shipping confirmation and payment initiation. | ACCEPTED |
| Q-27 | Brief §Footer / Layout & Pages | Footer requires a "Terms" link, but Terms is not in the page list. | (a) Add `/terms` static page; (b) link externally. | (a) Add a static `/terms` page and include it in the sitemap. | ACCEPTED |
| Q-28 | Brief §Tech Stack | Brief allows "TypeScript / JavaScript" on frontend and backend; no single language is pinned. | (a) TypeScript on both; (b) JavaScript on both; (c) mixed. | (a) TypeScript on client and server. | ACCEPTED |
| Q-29 | Brief §Authentication / §Data Design | Brief requires BetterAuth with the MongoDB adapter but also lists `password` in `users`; the auth storage layout is undefined. | (a) Map BetterAuth user model to `users`, keep internal auth collections separate; (b) store the password hash in `users.password`. | (a) Configure the BetterAuth user model name as `users` (MongoDB adapter). BetterAuth internal collections (`session`, `account`, `verification`, `jwks`) are listed as internal auth collections, not counted among the 8 business collections. The password hash lives in BetterAuth's `account` collection, so `users.password` is not stored. | ACCEPTED |
| Q-30 | Brief §Authentication / §Challenge 3 | Registration asks for "role selection (Buy or Sell)", which could permit a client-supplied role payload. | (a) Client sends role; (b) client sends intent, server derives role. | (b) `role` and `sellerStatus` are BetterAuth `additionalFields` with `input: false`. The client sends only an intent (`buy \| sell`); the server derives `role`/`sellerStatus`. No client-supplied role is ever trusted. | ACCEPTED |
| Q-31 | Brief §Layout & Pages / §User Dashboard F | "Become a Seller Page (for existing users)" and `/dashboard/user/become-seller` could be two separate forms. | (a) One shared form at both routes; (b) two independent forms. | (a) One shared form component serves both the public page and `/dashboard/user/become-seller`; public `/become-seller` redirects logged-in users to the dashboard route. | ACCEPTED |
| Q-32 | Brief §AI example / §Payment Integration | Example says "30,000 BDT" but no currency config or minor-unit policy is defined. | (a) BDT; (b) USD; (c) config constant with verification. | (c) Single config constant; verify BDT support in Stripe test mode before locking, fall back to USD. Amounts are stored as numbers in major units and converted to minor units only at the gateway boundary. | OPEN |
| Q-33 | Brief §Main Layout & Pages | Contact Page behavior (persistence vs UI only) is unspecified. | (a) UI + validation + toast; (b) persist messages. | (a) UI + validation + success toast only; nothing persisted. | ACCEPTED |
| Q-34 | Brief §Navbar / §Notifications | Notifications are specified but no UI surface or unread indicator is defined. | (a) Toast only; (b) bell + dropdown with unread count; (c) both. | (b) Bell icon + dropdown with unread count in navbar and dashboard header, backed by the `notifications` collection. | ACCEPTED |
| Q-35 | Q-08 / state-machines.md | Q-08 defines `refundRequest { status, reason, requestedAt, decidedAt }` but not its value set. | (a) `pending \| approved \| rejected`; (b) `requested \| approved \| rejected`; (c) boolean flag. | (a) Reuse the seller-application value set `pending \| approved \| rejected` for consistency with the admin decision flow. | ACCEPTED |
| Q-36 | Brief §Manage Listings | "Remove inappropriate listings" does not say whether the record is deleted or retained. | (a) Hard delete; (b) transition `approved → rejected` and retain for history. | (b) Retain the listing via `approved → rejected` so order snapshots and moderation history survive, consistent with Q-07. | ACCEPTED |
| Q-37 | Q-05 / roles-and-permissions.md | Q-05 forbids listing creation by pending sellers but does not define their buyer capabilities. | (a) Browse only; (b) full buyer behavior. | (a) Pending sellers may browse public listings but cannot buy, wishlist, or review until approval. | ACCEPTED |
| Q-38 | Brief §Login | "Implement Google social login (optional)." | (a) Skip in v1; (b) implement. | (a) DEFERRED: not in v1. If added later, Google signup creates `role=user`; selling requires the Become a Seller flow. | DEFERRED |
| Q-39 | Q-06 / Q-21 | Q-06 leaves reservation duration unspecified; Stripe sessions expire and callbacks can outlive a reservation. | (a) Fixed 15-min reservation; (b) Stripe-driven expiry with lazy cleanup. | (b) Stripe Checkout `expires_at` = 30 min (Stripe minimum); `reservedUntil` = session expiry + 5 min; `checkout.session.expired` webhook releases early. Lazy expiry remains. On callback with no reservation: record payment `paid`, auto-refund, cancel order. Stale `pending` orders (expired reservation, no paid payment) are cancelled when anyone reserves the listing or the buyer opens the order. | ACCEPTED |
| Q-40 | Q-12 / Challenge 3 | Q-12 leaves the JWT `role` claim ambiguous as an authorization source. | (a) Authorize from JWT role; (b) authorize from DB values by `sub`. | (b) Express reads `role`, `sellerStatus`, `isBanned` from the DB by JWT `sub` on every protected request and authorizes from DB values only. JWT `role` is a frontend routing hint, never used for authorization. | ACCEPTED |
| Q-41 | Q-08 / Q-16 | Q-08 restricts refunds to before `delivered`, but Q-16 allows the seller to mark delivery. | (a) Never refund after delivery; (b) narrow window after seller-marked delivery. | (b) If `deliveredBy=seller`, buyer may request a refund within 3 days of delivery; add `delivered → refunded` guarded by `deliveredBy=seller` and the 3-day window. If `deliveredBy=buyer`, no refund after delivery. | ACCEPTED |
| Q-42 | Q-08 | Refund approval sequence and webhook authenticity are undefined. | (a) Set statuses on admin click; (b) wait for gateway success and verify webhook signatures. | (b) Add a refund-request machine (`pending → approved \| rejected`; buyer creates, admin decides). Order and payment become `refunded` only AFTER Stripe refund succeeds; on failure nothing changes and admin sees the error. Listing returns to `approved` only after success. Webhook verifies `stripe-signature` against the raw body. | ACCEPTED |
| Q-43 | Q-21 / Brief §Payments | Retrying a failed payment and `orders.paymentStatus` mirroring are undefined. | (a) Reuse one payment record; (b) new record per attempt with terminal `failed`. | (b) Each attempt creates a NEW `payments` record; `failed` is terminal (remove `failed → pending`). `orders.paymentStatus` mirrors the latest attempt (`unpaid → paid \| failed`, `failed → paid` later, `paid → refunded`). Phase 2: partial unique index so an order has at most one `status=paid` payment. | ACCEPTED |
| Q-44 | Q-05 | Register-as-Seller application document timing contradicts "before the application can be reviewed". | (a) Collect document at signup; (b) create application with `nidOrDocument=null` and upload later. | (b) Create the application at signup with `nidOrDocument=null`; approval guard is `nidOrDocument != null`; admin lists show an "Incomplete" badge when the document is missing. | ACCEPTED |
| Q-45 | Brief §Buy Now / Q-06 | Checkout does not state that a buyer cannot buy their own listing or other preconditions. | (a) Allow self-purchase; (b) guard checkout. | (b) Require `buyerId != listing.sellerId`, listing `approved`, not reserved by another buyer, and seller `isBanned=false`. | ACCEPTED |
| Q-46 | Brief §My Listings / Q-10 | "Deleting a listing with existing orders must not affect historical records" does not define delete semantics. | (a) Hard delete with snapshots; (b) soft delete with snapshots. | (b) Soft delete via `deletedAt` (extension); block deletion while an active reservation or an order in `pending \| confirmed \| shipped` exists; `sold` listings are read-only. The listing row persists so reviews and orders keep working. | ACCEPTED |
| Q-47 | Q-22 / Brief §Edit Listing | Editing an approved listing and the meaning of "handle confirmed orders carefully" need transition rules. | (a) Edits stay approved; (b) content edits return to `pending`; (c) all edits blocked. | (b) Editing title, description, images, category, or condition returns an `approved` listing to `pending`; price and location edits do not. Add `rejected → pending` (seller edits and resubmits), `rejectionReason` (extension), and remove `rejected → [*]`. | ACCEPTED |
| Q-48 | Brief §Important Notes | Admin ban protection is not stated; RBAC must prevent self-ban and admin-on-admin actions. | (a) Allow any ban; (b) protect admin accounts. | (b) Admin accounts cannot be banned, suspended, or demoted; no self-ban and no admin-on-admin ban. | ACCEPTED |
| Q-49 | Q-05 / Q-17 / Q-44 | Submit, approve, and promote guards need atomicity and duplicate-pending protection. | (a) Independent writes with application-level checks; (b) guarded atomic transaction plus partial unique index. | (b) Submit/re-apply from `(user, none)`, `(seller, pending)`, and `(seller, rejected)` requires no existing `pending` application; Become a Seller from `(seller, rejected)` is the re-apply transition. Approve requires target `status=pending` AND `nidOrDocument != null` and is one MongoDB transaction (application → approved, user role/`sellerStatus`, notification). Promote from `(seller, pending)`/`(seller, rejected)` closes an open pending application as `approved` or creates an approved record in the same atomic action. For `(user, none)`, UI "rejected" is derived from the newest application record, not stored on `users`. | ACCEPTED |
| Q-50 | Q-39 / Q-21 | Q-39 covers only a lost reservation; any cancellation can leave a live Stripe session. | (a) Let sessions expire naturally; (b) expire sessions on cancel and re-check purchasability at callback/webhook. | (b) On every cancellation (buyer cancel, lazy stale, admin listing removal, seller ban) call `stripe.checkout.sessions.expire(sessionId)` and release the reservation. Callback/webhook re-checks: if order is not `pending`, listing not `approved`, seller banned, or reservation not held by this buyer → record payment `paid`, auto-refund, order `cancelled`, `paymentStatus=refunded`. Replaces Q-39 "lost reservation" wording. | ACCEPTED |
| Q-51 | Derived from Q-07 | Admin removal or seller ban of a listing with an active reservation is undefined. | (a) Leave reservation until expiry; (b) cancel in the same action. | (b) Admin removal (`approved → rejected`) cancels pending orders, expires sessions, releases reservation; seller ban does the same for the seller's reserved listings. Confirmed/shipped orders continue (Q-07). | ACCEPTED |
| Q-52 | Q-08 / Q-46 | Listing state after refund is undefined for shipped/delivered orders. | (a) Always return to `approved`; (b) only from `confirmed`. | (b) Listing returns to `approved` ONLY when the order was still `confirmed` (not shipped). Refunds from `shipped`/`delivered` leave it `sold`; physical return is out of scope, seller creates a new listing. | ACCEPTED |
| Q-53 | Q-08 | An order with an open refund request can still be shipped or delivered. | (a) Allow; (b) freeze. | (b) While `refundRequest.status=pending`, ship and deliver transitions return `409`. One refund request per order; `rejected` is final. | ACCEPTED |
| Q-54 | Q-44 / Q-49 | A signup-created application with null document has no explicit attach step. | (a) Upload form only; (b) explicit state transition. | (b) Add `(seller, pending) → (seller, pending)` "Attach document" (actor: user; sets `nidOrDocument` on the pending application) with an FR; same for a `(user, none)` application created without a document. | ACCEPTED |
| Q-55 | Q-43 | "Mirrors latest attempt" wrongly implies a new `pending` attempt changes order payment status. | (a) Mirror every attempt; (b) mirror terminal outcomes only. | (b) `orders.paymentStatus` changes only on terminal outcomes (`paid`, `failed`, `refunded`), never on a new `pending` payment record. | ACCEPTED |
| Q-56 | Q-39 / Q-43 | Retrying a failed payment after reservation expiry is undefined. | (a) Always re-checkout; (b) extend or re-acquire atomically. | (b) A new Stripe session for the same order extends `reservedUntil` and order `expiresAt` to new session expiry + 5 min ONLY if reservation is still held by this buyer and unexpired; otherwise re-acquire atomically and return `409` if another buyer holds it. | ACCEPTED |
| Q-57 | Brief Challenge 2 | `$text` blocks partial-word matches and requires a text index. | (a) Keep `$text`; (b) escaped case-insensitive `$regex` with `$or`. | (b) Search title and description with escaped, case-insensitive `$regex` (`$or`) so partial words match; escape all user input before building the regex (regex-injection rule, NFR-SEC + BR-SEARCH-02). Location filter = escaped case-insensitive "contains" regex. Remove text index and location compound index. | ACCEPTED |
| Q-58 | Brief §Notifications | `order_placed` fires at creation and refund decisions have no type. | (a) As-is; (b) align with payment success and order status. | (b) Seller `order_placed` notification fires on `pending → confirmed` (payment verified), not on order creation. Refund decisions use the `order_status` notification type. | ACCEPTED |
| Q-59 | Q-21 / Q-57 | Callback/webhook does not verify gateway amounts or locate the order by server-side session id. | (a) Trust session metadata; (b) compare amount/currency and locate via `orders.sessionId`. | (b) Compare `session.amount_total` to the minor-unit form of `order.amount` and `session.currency` to `order.currency`; locate the order via `orders.sessionId` in our DB, never from query string or Stripe metadata. Any mismatch is a purchasability failure (refund path) logged for admin. One shared helper converts major→minor units with `Math.round` and config currency exponent. | ACCEPTED |
| Q-60 | Q-43 / Q-50 | Payment row creation and confirmation are not tied to the Stripe session idempotently. | (a) Create row on confirmation; (b) create pending row with session, conditional confirm. | (b) Create `payments` row `pending` with the session (`transactionId = session.id`, `paymentIntentId` in `gatewayResponse`); confirm via conditional `{ transactionId, status:'pending' } → paid` (null = already handled). Confirmation (payment paid, order confirmed + `paymentStatus=paid`, listing sold, timeline, notifications) is one transaction. Duplicate paid index error → refund that attempt, set `pending → refunded` with `refundReason='duplicate_payment'`. `checkout.session.expired` sets that attempt `pending → failed`. | ACCEPTED |
| Q-61 | Q-42 / Q-52 | Refund failures leave no retry path and freeze rules stop at `pending`. | (a) Ignore failures; (b) idempotency key + retry endpoints + extended freeze. | (b) Every Stripe refund uses idempotency key `refund-<paymentId>`. Auto-refund failure: order `cancelled`, payment stays `paid` with `refundError`, appears in admin "needs attention", retried via endpoint. Admin approval executes refund in same request; on failure `refundRequest.status=approved` with `refundError` and can be retried. Ship/deliver freeze while request is `pending` OR `approved` and unexecuted. `charge.refunded` webhook is an idempotent safety net completing DB state. | ACCEPTED |
| Q-62 | Q-39 / Q-50 | "30 min" is duplicated and no compensation exists for post-reservation failures. | (a) Literal 30 everywhere; (b) named constant + compensation. | (b) `CHECKOUT_SESSION_TTL_MIN = 31`; `reservedUntil`/`expiresAt` = session expiry + 5 min. If order insert or session creation fails after reservation, release reservation and cancel order in catch path. Card payments only (`payment_method_types:['card']`); handlers require `payment_status==='paid'`. | ACCEPTED |
| Q-63 | Q-06 / Q-43 | Multiple pending orders can exist for one listing. | (a) Allow; (b) partial unique index + reuse. | (b) Partial unique index on `orders.listingId` where `status=pending`. Buy Now by a buyer with an existing pending order reuses it (new session via retry rules). Retry expires the old live session before creating the new one; stale-order cancellation runs BEFORE reservation. | ACCEPTED |
| Q-64 | Q-50 / Q-64 | Purchasability re-check wrongly depends on `expiresAt > now`. | (a) Keep time guard; (b) use reservation ownership. | (b) Re-check `reservedBy == buyerId` (not time); keep order `pending`, listing `approved`, seller not banned. | ACCEPTED |
| Q-65 | Q-50 / Q-65 | Cancel and lazy cancel can race with a completed Stripe session. | (a) Cancel unconditionally; (b) check session status first. | (b) Before cancelling call `sessions.expire`; if Stripe says the session is already complete, run the confirmation handler instead of cancelling. Lazy cancel retrieves session status first. | ACCEPTED |
| Q-66 | Q-49 / Q-51 | External Stripe calls inside DB transactions can roll back inconsistently. | (a) Keep inside transaction; (b) commit first, then external calls. | (b) Commit DB state first, then perform Stripe cleanup (expire, refunds) with idempotent retries; purchasability re-check is the safety net. Ban/unban transaction writes `isBanned` and `sellerIsBanned`; after commit cancels pending orders and expires sessions. Reservation `null` result: re-read listing to return `ERR_LISTING_RESERVED` vs `ERR_LISTING_UNAVAILABLE`. | ACCEPTED |
| Q-67 | Brief Challenge 3 / Q-40 | API input handling, JWT options, CORS, and ownership lack concrete hardening rules. | (a) Current middleware; (b) strict schema + issuer/audience + explicit public routes + in-filter ownership + Helmet/error chain. | (b) Strict validation rejecting unknown keys; coerce query values; never pass `req.query` to a Mongo filter. `verifyJwt` reads only `Authorization: Bearer`, checks issuer AND audience, restricts algorithms (default EdDSA); expired → `401 ERR_AUTH_TOKEN_EXPIRED` with one client refresh/retry. CORS never throws 403 and allows no-Origin requests; explicit PUBLIC ROUTES skip verifyJwt. Ownership inside query filter with per-resource predicates; non-owner → 404, wrong role → 403; distinct `ERR_SELLER_NOT_APPROVED`/`ERR_ACCOUNT_BANNED`; ban revokes BetterAuth sessions. Add Helmet, JSON body limit, central error/404 handlers, `asyncHandler`; rate limiting uses MongoDB-backed store or documented serverless limitation; set `trust proxy`. | ACCEPTED |

## Assumption log

> ASSUMPTION: Q-01 — `notifications` is collection #7 because the Notifications section requires persisted records and the brief enumerates only seven of eight.
> ASSUMPTION: Q-02 — Filling the skipped dashboard letters with a wishlist page and "no extra page" preserves the brief's exact route set without inventing admin sections.
> ASSUMPTION: Q-03 — `delivered` is used because it is the stored enum value; `completed` appears only in prose.
> ASSUMPTION: Q-04 — `approved` is the public state and `active` a reporting alias because both appear in the brief and dashboards count "active".
> ASSUMPTION: Q-05 — One `sellerApplications` queue gives admin a single review surface; rejection keeps the short-term role of each entry path and permits a fresh application.
> ASSUMPTION: Q-06 — `reservedBy`/`reservedUntil` extend the brief to prevent double-selling; lazy expiry avoids a scheduler dependency.
> ASSUMPTION: Q-07 — Hiding rather than deleting preserves audit history and in-flight orders.
> ASSUMPTION: Q-08 — `refundRequest { status, reason, requestedAt, decidedAt }` extends the brief so a buyer request is trackable; restricting it to before `delivered` matches "paid, not-yet-delivered".
> ASSUMPTION: Q-09 — Computed average rating avoids a denormalized field not present in the brief.
> ASSUMPTION: Q-10 — Snapshotting price fields is required so historical orders survive listing deletion.
> ASSUMPTION: Q-11 — Private object storage is required for identity documents; public storage suffices for listing images.
> ASSUMPTION: Q-12 — Reading mutable status from DB per request prevents stale JWT authorization after approvals or bans.
> ASSUMPTION: Q-13 — Stripe Checkout test mode and ShadCN are the first options listed in the brief's tech stack; owner accepted.
> ASSUMPTION: Q-14 — An order must predate payment because `payments.orderId` and cancellation rules require it.
> ASSUMPTION: Q-15 — No enum value is added beyond those the brief defines.
> ASSUMPTION: Q-16 — `deliveredBy` and a status timeline extend the brief to record who fulfilled each transition; both roles can mark delivered because the brief grants the action to each.
> ASSUMPTION: Q-17 — An approved application record keeps promotion auditable in the same collection.
> ASSUMPTION: Q-18 — Only `isBanned` exists in the users field list, so v1 reuses it for suspension; `banReason`/`bannedAt` are optional extensions.
> ASSUMPTION: Q-19 — No `verified` field exists in the brief; application approval is the closest defined action.
> ASSUMPTION: Q-20 — Reviews are the only user-generated text with ratings, so they are the only testimonial source.
> ASSUMPTION: Q-21 — Backend callback is primary because the brief says the gateway returns to the backend; the webhook is a safety net and both must be idempotent.
> ASSUMPTION: Q-22 — Snapshots already protect history; freezing price protects the active checkout.
> ASSUMPTION: Q-23 — Fixed limits make dashboards testable and deterministic.
> ASSUMPTION: Q-24 — The order-detail requirement is explicit, so the receipt button is implemented for paid orders.
> ASSUMPTION: Q-25 — `isFeatured` is admin-controlled in the brief's Manage Listings section.
> ASSUMPTION: Q-26 — A dedicated checkout route is required by the payment workflow's redirect step.
> ASSUMPTION: Q-27 — The footer's Terms link needs a target route to avoid a broken link.
> ASSUMPTION: Q-28 — "TypeScript / JavaScript" is a choice, not a mandate; TypeScript is pinned for type safety across client and server.
> ASSUMPTION: Q-29 — BetterAuth owns auth storage, so `users.password` from the brief is replaced by the hash in `account`; internal collections are not business collections.
> ASSUMPTION: Q-30 — "role selection" is interpreted as an intent signal; `input: false` prevents privilege escalation via payload.
> ASSUMPTION: Q-31 — One shared form avoids divergent validation between the public and dashboard entry points.
> ASSUMPTION: Q-32 — A single currency constant and major-unit storage are needed before gateway conversion; BDT support is unverified.
> ASSUMPTION: Q-33 — No message collection exists in the brief, so the contact form is UI-only.
> ASSUMPTION: Q-34 — A bell with unread count is the minimal UI for the required notification triggers.
> ASSUMPTION: Q-35 — Reusing the application status values keeps the refund decision vocabulary consistent.
> ASSUMPTION: Q-36 — Retaining a removed listing preserves snapshots and moderation history, consistent with hide-not-delete.
> ASSUMPTION: Q-37 — Pending sellers are restricted to browsing because seller-only APIs and listing creation are explicitly blocked.
> ASSUMPTION: Q-38 — Google social login is explicitly optional in the brief, so v1 omits it; if added later, Google signup creates `role=user` and selling requires Become a Seller.
> ASSUMPTION: Q-39 — Tying reservation length to Stripe session expiry prevents a paid session from outliving its hold; 30+5 minutes uses Stripe's minimum session life.
> ASSUMPTION: Q-40 — DB values by `sub` are authoritative because approvals and bans change after token issuance; the JWT role claim is only a routing hint.
> ASSUMPTION: Q-41 — Seller-marked delivery may be premature, so a 3-day buyer window is allowed only in that case.
> ASSUMPTION: Q-42 — Gateway success must precede state changes so a failed refund never reports success; raw-body signature verification matches Stripe's webhook contract.
> ASSUMPTION: Q-43 — A new record per attempt preserves an auditable payment history and the partial index enforces the no-duplicate-payment invariant.
> ASSUMPTION: Q-44 — Creating the application with a null document keeps one queue while making missing documents visible as "Incomplete".
> ASSUMPTION: Q-45 — Buying one's own listing is not a real marketplace transaction; the other guards prevent stale or banned-seller checkouts.
> ASSUMPTION: Q-46 — Soft delete preserves order and review history while removing the listing from public queries.
> ASSUMPTION: Q-47 — Content changes affect moderation but price/location do not, and editing a rejection is equivalent to resubmission.
> ASSUMPTION: Q-48 — Protecting admin accounts prevents lockout and privilege loss from moderation actions.
> ASSUMPTION: Q-49 — Duplicate pending applications and half-approved accounts are prevented by a transaction plus a partial unique index; the brief defines neither mechanism.
> ASSUMPTION: Q-50 — Expiring sessions on cancel and re-checking purchasability prevents paid orders for unavailable items; generalized from Q-39.
> ASSUMPTION: Q-51 — Admin/ban actions must not leave a hidden listing reserved; cancelling in the same action avoids orphan holds.
> ASSUMPTION: Q-52 — A shipped/delivered item has left the seller's control, so the listing stays `sold` after refund.
> ASSUMPTION: Q-53 — Shipping during an open refund risks conflicting fulfillment; rejecting the request is final.
> ASSUMPTION: Q-54 — An explicit attach transition keeps the pending application state machine complete.
> ASSUMPTION: Q-55 — A `pending` attempt is not an outcome; exposing it on the order would mislead dashboards.
> ASSUMPTION: Q-56 — Retrying should reuse the hold when valid, otherwise re-acquire atomically to preserve single-quantity safety.
> ASSUMPTION: Q-57 — Escaped case-insensitive regex gives partial-word matching without a text index; escaping prevents regex injection.
> ASSUMPTION: Q-58 — A seller should be notified when an order is actually paid; refund decisions are order-status updates.

## Phase 2 requirements

The following are binding inputs for the database and architecture docs (Phase 2); each extends the brief and is logged here per the ground rules.

1. **Denormalized ban flag on listings.** `listings.sellerIsBanned` is kept in sync with `users.isBanned` on every ban/unban so public search is a single-collection query rather than a `$lookup` per result.
   > ASSUMPTION: Q-07/Q-18 — A denormalized flag avoids a join on the hottest query path; sync is required on every ban state change.
2. **Partial unique index for payments.** A partial unique index on `payments.orderId` where `status=paid` enforces Q-43 (at most one paid payment per order); the ordinary unique index on `transactionId` remains.
   > ASSUMPTION: Q-43 — The database enforces the no-duplicate-payment invariant even if two verification paths race.
3. **Listing persistence for history.** `reviews` and `orders` keep snapshot fields and/or reference a persisting listing row per Q-46; no hard delete removes data needed by history or trust-score aggregation.
   > ASSUMPTION: Q-10/Q-46 — Historical receipts, reviews, and aggregation must remain valid after a seller deletes a listing.
4. **One pending seller application per user.** Partial unique index on `sellerApplications.userId` where `status=pending` enforces the Q-49 submit/re-apply guard; approval and promotion write in a MongoDB transaction (Atlas replica set).
   > ASSUMPTION: Q-49 — Database-level enforcement prevents duplicate pending records from concurrent submissions.
5. **Notification type vocabulary.** `notifications.type` uses `listing_approved`, `listing_rejected`, `application_approved`, `application_rejected`, `order_placed`, `payment_success`, `order_status`; defined in `domain/state-machines.md` so it has one owner.
   > ASSUMPTION: Q-34 — The five brief triggers plus both listing/application decisions need a machine-readable discriminator.

## Related docs

- [docs/README.md](../README.md)
- [original brief](../requirements/original-brief.md)
