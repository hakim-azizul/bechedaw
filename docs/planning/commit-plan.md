Purpose: Define the ordered commits with the exact paths and message for each task.

# Commit plan

> Q-76: one repository and at least 32 meaningful code commits in total. This plan has **54 code commits**. Docs-only commits do not count.
> Q-90: the owner runs every command, from the repository root, one task at a time.

```text
git add <paths>
git commit -m "<message>"
git push
```

- `docs` is in every row because the progress tracker, and any doc the task changes, is committed with the task.
- Run `git status` before committing. Only files of the current task may be listed, and never `.env` or `.env.local`.
- If a task touches anything outside its row, the agent gives the corrected command when it stops.
- A bug found later gets its own `fix(api):` or `fix(web):` commit; the numbers below do not change.
- Every commit is pushed right away, so everything is live before the smoke test.

## Commits

| # | Day | Task | `git add` | Message |
|---:|---|---|---|---|
| 1 | Dec 18 | TASK-S-09 | `api docs` | `chore(api): initialize express typescript project for vercel` |
| 2 | Dec 18 | TASK-C-08 | `web docs` | `chore(web): initialize nextjs app router project` |
| 3 | Dec 18 | TASK-S-10 | `api docs` | `feat(api): add env validation and mongodb connection` |
| 4 | Dec 18 | TASK-S-11 | `api docs` | `feat(api): add security middleware and error envelope` |
| 5 | Dec 18 | TASK-S-12 | `api docs` | `feat(api): integrate betterauth with mongodb adapter and jwks` |
| 6 | Dec 18 | TASK-C-09 | `web docs` | `feat(web): proxy auth requests to the api` |
| 7 | Dec 18 | TASK-C-10 | `web docs` | `feat(web): add theme tokens and shared ui primitives` |
| 8 | Dec 18 | TASK-C-11 | `web docs` | `feat(web): add navbar footer and error pages` |
| 9 | Dec 19 | TASK-S-13 | `api docs` | `feat(api): add jwt verification and role guards` |
| 10 | Dec 19 | TASK-S-14 | `api docs` | `feat(api): add mongodb backed rate limiting` |
| 11 | Dec 19 | TASK-S-15 | `api docs` | `feat(api): add profile and signed upload endpoints` |
| 12 | Dec 19 | TASK-C-12 | `web docs` | `feat(web): add api client and login session flow` |
| 13 | Dec 19 | TASK-C-13 | `web docs` | `feat(web): add registration with required profile image` |
| 14 | Dec 19 | TASK-C-14 | `web docs` | `feat(web): add route guards and role dashboard shells` |
| 15 | Dec 19 | TASK-S-16 | `api docs` | `feat(api): add category crud endpoints` |
| 16 | Dec 19 | TASK-S-17 | `api docs` | `chore(api): seed categories` |
| 17 | Dec 19 | TASK-C-15 | `web docs` | `feat(web): add category management and categories page` |
| 18 | Dec 19 | TASK-C-16 | `web docs` | `feat(web): add profile settings pages` |
| 19 | Dec 19 | TASK-C-17 | `web docs` | `feat(web): add about contact and terms pages` |
| 20 | Dec 20 | TASK-S-18 | `api docs` | `feat(api): add seller listing endpoints` |
| 21 | Dec 20 | TASK-S-19 | `api docs` | `feat(api): add listing search filters sorting and pagination` |
| 22 | Dec 20 | TASK-S-20 | `api docs` | `feat(api): add seller application approval workflow` |
| 23 | Dec 20 | TASK-S-21 | `api docs` | `feat(api): add listing moderation endpoints` |
| 24 | Dec 20 | TASK-S-22 | `api docs` | `chore(api): seed approved marketplace listings` |
| 25 | Dec 20 | TASK-C-18 | `web docs` | `feat(web): add browse and category listing pages` |
| 26 | Dec 20 | TASK-C-19 | `web docs` | `feat(web): add listing details page` |
| 27 | Dec 20 | TASK-C-20 | `web docs` | `feat(web): add home page sections` |
| 28 | Dec 20 | TASK-C-21 | `web docs` | `feat(web): add seller listing management` |
| 29 | Dec 20 | TASK-C-22 | `web docs` | `feat(web): add become seller and status pages` |
| 30 | Dec 20 | TASK-C-23 | `web docs` | `feat(web): add admin seller and listing moderation` |
| 31 | Dec 20 | TASK-S-23 | `api docs` | `feat(api): add stripe client and money helpers` |
| 32 | Dec 21 | TASK-S-24 | `api docs` | `feat(api): add checkout with atomic reservation` |
| 33 | Dec 21 | TASK-S-25 | `api docs` | `feat(api): verify payments through callback and webhook` |
| 34 | Dec 21 | TASK-S-26 | `api docs` | `feat(api): add order lists details and fulfillment` |
| 35 | Dec 21 | TASK-C-24 | `web docs` | `feat(web): add checkout and payment result pages` |
| 36 | Dec 21 | TASK-C-25 | `web docs` | `feat(web): add buyer order pages` |
| 37 | Dec 21 | TASK-C-26 | `web docs` | `feat(web): add seller sales and purchases` |
| 38 | Dec 21 | TASK-S-27 | `api docs` | `feat(api): add order cancellation and payment retry` |
| 39 | Dec 21 | TASK-S-28 | `api docs` | `feat(api): add refund requests and stripe refunds` |
| 40 | Dec 21 | TASK-S-29 | `api docs` | `feat(api): add payment history and receipts` |
| 41 | Dec 21 | TASK-C-27 | `web docs` | `feat(web): add payment history receipt and refund actions` |
| 42 | Dec 21 | TASK-S-30 | `api docs` | `feat(api): add reviews and seller trust score` |
| 43 | Dec 21 | TASK-S-31 | `api docs` | `feat(api): add wishlist and notification endpoints` |
| 44 | Dec 21 | TASK-C-28 | `web docs` | `feat(web): add reviews and testimonials` |
| 45 | Dec 21 | TASK-C-29 | `web docs` | `feat(web): add wishlist and notification bell` |
| 46 | Dec 22 | TASK-S-32 | `api docs` | `feat(api): add user management and ban propagation` |
| 47 | Dec 22 | TASK-C-30 | `web docs` | `feat(web): add admin user and order management` |
| 48 | Dec 22 | TASK-C-31 | `api web docs` | `feat(web): add admin transactions and review moderation` |
| 49 | Dec 22 | TASK-S-33 | `api docs` | `feat(api): add dashboard analytics pipelines` |
| 50 | Dec 22 | TASK-C-32 | `api web docs` | `feat(web): add dashboard statistics and charts` |
| 51 | Dec 22 | TASK-S-34 | `api docs` | `feat(api): add bechedaw assistant endpoints` |
| 52 | Dec 22 | TASK-C-33 | `web docs` | `feat(web): add bechedaw assistant chat` |
| 53 | Dec 23 | TASK-S-35 | `docs` | `docs: record the production demo data check` |
| 54 | Dec 23 | TASK-C-34 | `web docs` | `fix(web): polish responsive and accessibility states` |
| 55 | Dec 23 | TASK-C-35 | `README.md docs` | `docs: add project readme with live links and credentials` |

## Extras (Q-88)

| # | Task | `git add` | Message |
|---:|---|---|---|
| 56 | TASK-S-36 | `api docs` | `feat(api): add pdf receipt generation` |
| 57 | TASK-S-37 | `api docs` | `feat(api): notify wishlist users on price drops` |

## Verification

Count code commits with `git log --oneline -- web api`; the result must be at least 32.

## Related docs

- [task-breakdown.md](task-breakdown.md)
- [../architecture/repositories-and-git.md](../architecture/repositories-and-git.md)
- [../requirements/grading-checklist.md](../requirements/grading-checklist.md)
