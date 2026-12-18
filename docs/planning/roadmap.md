Purpose: Define the day-by-day delivery schedule up to submission on 2026-12-23.

# Roadmap

> Hard deadline: submit on 2026-12-23 (Q-89). Deployment comes first, and every day ends with the production smoke test in [testing-plan.md](testing-plan.md).

| Date | Focus | Commits |
|---|---|---|
| 2026-12-18 | Docs pass (at most half the day). Scaffolds, both apps live, auth proxy proven in production | #1-#8 |
| 2026-12-19 | Auth, guards, dashboard shells, categories | #9-#19 |
| 2026-12-20 | Listings, search, seller applications, moderation, Stripe BDT check | #20-#31 |
| 2026-12-21 | Checkout, payment, orders, refunds, reviews, wishlist, notifications | #32-#45 |
| 2026-12-22 | Admin pages, analytics, AI assistant | #46-#52 |
| 2026-12-23 | Demo data check, production test of all roles, README, submit | #53-#55 |

## Owner setup

Only the owner can create these accounts and enter the values. Variable names: [../architecture/environment-variables.md](../architecture/environment-variables.md). Never paste a secret into the chat or a committed file.

| Needed by | What |
|---|---|
| Dec 18, before commit #1 is deployed | GitHub repository pushed; two Vercel projects (`web/`, `api/`); MongoDB Atlas cluster and database user; BetterAuth secret |
| Dec 19, before TASK-S-15 | Cloudinary account |
| Dec 20, before TASK-S-23 | Stripe test secret key |
| Dec 21, before TASK-S-25 | Stripe webhook pointing to the live API, and its signing secret |
| Dec 22, before TASK-S-34 | Gemini API key |

## If a day slips

1. Extras are dropped first (Q-88).
2. Dec 21 is the heaviest day. TASK-S-24 to TASK-C-26 come first, so that a buyer can pay and an order can be delivered. Cancel, retry, refunds, history, reviews and wishlist can move to the morning of Dec 22.
3. A failed smoke test is fixed before any new task starts.
4. No new features on Dec 23: only the demo data check, polish, fixes and the README.

## Related docs

- [task-breakdown.md](task-breakdown.md)
- [commit-plan.md](commit-plan.md)
- [risks.md](risks.md)
- [deployment-checklist.md](deployment-checklist.md)
