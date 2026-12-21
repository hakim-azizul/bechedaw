Purpose: Define the daily production smoke test, the tests per role, and the negative tests.

# Testing plan

> Accounts and data: [../database/seed-data.md](../database/seed-data.md). Run everything on the live URLs; passing locally does not count. Payments use Stripe test mode only.

## Daily smoke test (Q-89)

Run at the end of every day, after pushing. Record the result in [progress-tracker.md](progress-tracker.md).

- [ ] Landing page loads with the right colors and logo, and no error on screen or in the browser console.
- [ ] Every route built so far survives a hard refresh.
- [ ] From Dec 18 the session survives a refresh. From Dec 19 refreshing a private page keeps the user logged in, for each role.
- [ ] No CORS, 404 or 504 errors in the network tab.
- [ ] Today's features work for each role that uses them.
- [ ] Yesterday's main flow still works.

## Tests per role

| Role | Flow that must pass | Covers |
|---|---|---|
| Guest | Browse, search, filter, sort, go to page 2, open a listing, use the assistant; Buy Now leads to login and back | FR-LIST-01, FR-SEARCH-01, FR-SEARCH-04, FR-AI-01 |
| User | Register with an image, buy with a test card, see the paid order, mark delivered after shipping, review, download receipt, wishlist, apply to sell | FR-AUTH-01, FR-PAY-02, FR-ORDER-06, FR-REVIEW-01, FR-ORDER-09, FR-LIST-10, FR-SELLER-01 |
| Pending seller | Login shows the status page; upload a document; buy a product as a buyer (Q-84) | FR-SELLER-02, FR-SELLER-06 |
| Approved seller | Create, edit and delete a listing; ship an order; see revenue; buy from another seller | FR-LIST-02, FR-ORDER-05, FR-ANALYTICS-01, FR-ORDER-03 |
| Admin | Approve a seller and a listing, feature a listing, manage categories, ban and unban, promote, approve a refund, remove a review, read charts | FR-SELLER-03, FR-LIST-08, FR-ADMIN-02, FR-ORDER-08, FR-ADMIN-08, FR-ADMIN-09 |

## Negative tests

Call the API directly where the UI hides the action. Error codes: [../api/conventions.md](../api/conventions.md).

| # | Test | Expected | Covers |
|---:|---|---|---|
| 1 | Pending or rejected seller creates a listing | `403` | FR-SELLER-06, BR-AUTH-05 |
| 2 | User or seller calls an admin endpoint | `403` | FR-AUTH-06 |
| 3 | User opens another user's order by ID | `404` | FR-AUTH-07, NFR-SEC-02 |
| 4 | Seller edits another seller's listing | `404` | FR-AUTH-07 |
| 5 | Registration payload contains `role=admin` | No admin account is created | FR-AUTH-08, NFR-SEC-03 |
| 6 | Register form without an image, with a PDF, or with a file over 5 MB | Form blocks submit; no request is sent | FR-AUTH-01 |
| 7 | Profile image upload fails after the account is created | Account works; user is told to add the image from the profile page | FR-AUTH-01 |
| 8 | Banned user logs in, or calls the API with a token issued before the ban | `/banned` page; API `403` | FR-ADMIN-13, FR-AUTH-10 |
| 9 | Checkout request contains a price | Rejected; the amount always comes from the database | NFR-SEC-01, NFR-SEC-22 |
| 10 | Two buyers check out the same listing at once | One session; the other gets `409` | FR-ORDER-02 |
| 11 | Buyer closes Stripe's page and another buyer checks out after 10 minutes | Listing can be bought again; the old order is cancelled | FR-ORDER-11 |
| 12 | Callback is reopened and the webhook is resent after payment | Still one paid payment and one confirmed order | NFR-SEC-04 |
| 13 | Payment is started for a cancelled order | `409` | FR-PAY-01, BR-ORDER-04 |
| 14 | Webhook with a wrong signature | `400`, nothing changes | FR-PAY-08 |
| 15 | Seller buys their own listing | `409` | FR-ORDER-10 |
| 16 | Second review for one order; review before delivery | `409` | FR-REVIEW-01, FR-REVIEW-02 |
| 17 | Seller ships while a refund request is open | `409` | FR-ORDER-14 |
| 18 | Admin bans themselves or another admin | `403` | FR-ADMIN-10 |
| 19 | Category with listings is deleted | `409` with a clear message | FR-LIST-07 |
| 20 | Search text contains regex characters such as `.*` | Treated as plain text | NFR-SEC-13 |
| 21 | Login link has an external `next` address | User lands on their own dashboard | NFR-SEC-24 |
| 22 | Assistant is asked for a product that does not exist | Says none was found; invents nothing | FR-AI-04 |
| 23 | Assistant is called repeatedly as a guest | `429` and a friendly message | NFR-SEC-10 |
| 24 | Every private page is hard-refreshed in production, per role | Page reloads; never the login page | NFR-REL-02 |
| 25 | Buyer cancels on Stripe's page 3 times for one listing within 30 minutes | Item is free for others; this buyer gets a clear message for 30 minutes | BR-ORDER-16 |
| 26 | Assistant is told to ignore its rules, or asked for code or general knowledge | Declines politely, in the user's language | FR-AI-04, FR-AI-07 |

Some endpoints also have a script for the local API. How to run it is explained at its top.

- `api/tests/wishlist-notifications.mjs`: wishlist and notifications
- `api/tests/user-management.mjs`: user list, ban and unban
- `api/tests/admin-moderation.mjs`: refund request filter, transactions, retry of failed refunds, removing reviews
- `api/tests/analytics.mjs`: dashboard statistics, compared with a manual count
- `api/tests/list-sorting.mjs`: sort of the dashboard lists (Q-119), one item a page, and refused sort names
- `api/tests/ai-assistant.mjs`: AI assistant, first with a replaced Gemini, then with the real one

## Final run (Dec 23)

- [ ] All role flows and negative tests pass on the live site after the demo data check.
- [ ] Pages checked at 360, 768 and 1280 px.
- [ ] [deployment-checklist.md](deployment-checklist.md) and [../requirements/grading-checklist.md](../requirements/grading-checklist.md) are complete.

## Related docs

- [roadmap.md](roadmap.md)
- [progress-tracker.md](progress-tracker.md)
- [../database/seed-data.md](../database/seed-data.md)
- [../requirements/deployment-requirements.md](../requirements/deployment-requirements.md)
