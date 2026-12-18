Purpose: Define the ordered monorepo commit plan (>=40 code commits) for Bechedaw.com (Q-76).

# Commit plan

> Amended by Q-76: one repo (`web/`, `api/`), >=32 meaningful code commits total (target 40+). Docs-only commits do not count toward the 32. Use `git log --oneline -- web api` to count.

## Ordered code commits (target 40)

| # | Scope | Message | Phase |
|---:|---|---|---|
| 1 | api | `chore(api): initialize express typescript project` | Setup |
| 2 | api | `feat(api): add env config and mongodb connection` | Setup |
| 3 | api | `feat(api): add core middleware and error envelope` | Foundation |
| 4 | web | `chore(web): initialize nextjs app router project` | Setup |
| 5 | web | `feat(web): configure tailwind shadcn theme tokens` | Foundation |
| 6 | web | `feat(web): add app layout navbar footer routes` | Foundation |
| 7 | api | `feat(api): integrate betterauth mongodb adapter and jwks` | Auth |
| 8 | api | `feat(api): add jwt verification and db user resolution` | Auth |
| 9 | web | `feat(web): add register login session flows` | Auth |
| 10 | web | `feat(web): add route guards and role dashboards shell` | Auth |
| 11 | api | `feat(api): add category model and crud endpoints` | Catalog |
| 12 | api | `feat(api): add listing model and public listing endpoints` | Catalog |
| 13 | api | `feat(api): add listing search filter sort pagination` | Catalog |
| 14 | web | `feat(web): add home categories and featured listings` | Catalog |
| 15 | web | `feat(web): add browse listings filters and detail page` | Catalog |
| 16 | api | `feat(api): add seller application endpoints and approval flow` | Seller |
| 17 | web | `feat(web): add become-seller and seller status pages` | Seller |
| 18 | api | `feat(api): add seller listing create edit delete endpoints` | Seller |
| 19 | web | `feat(web): add seller listings management forms` | Seller |
| 20 | api | `feat(api): add order checkout reservation and snapshot` | Orders |
| 21 | api | `feat(api): add stripe checkout callback webhook handlers` | Payments |
| 22 | api | `feat(api): add payment retry cancel and refund flows` | Payments |
| 23 | web | `feat(web): add checkout and payment result pages` | Payments |
| 24 | web | `feat(web): add user orders detail receipt actions` | Orders |
| 25 | api | `feat(api): add order fulfillment and refund request endpoints` | Orders |
| 26 | web | `feat(web): add seller sales and fulfillment actions` | Orders |
| 27 | api | `feat(api): add reviews wishlist notifications endpoints` | Engagement |
| 28 | web | `feat(web): add reviews wishlist notifications ui` | Engagement |
| 29 | api | `feat(api): add admin management and moderation endpoints` | Admin |
| 30 | web | `feat(web): add admin dashboards and management tables` | Admin |
| 31 | api | `feat(api): add dashboard aggregation endpoints` | Analytics |
| 32 | web | `feat(web): add dashboard stats charts and empty states` | Analytics |
| 33 | api | `feat(api): add gemini assistant backend endpoints` | AI |
| 34 | web | `feat(web): add bechedaw assistant chat ui` | AI |
| 35 | api | `feat(api): add upload signing and document access endpoints` | Uploads |
| 36 | web | `feat(web): integrate cloudinary uploads in forms` | Uploads |
| 37 | api | `fix(api): harden validation cors auth and ownership guards` | Hardening |
| 38 | web | `fix(web): polish responsive states and route guard handling` | Hardening |
| 39 | api | `fix(api): stabilize payment webhook idempotency and refunds` | Hardening |
| 40 | web | `fix(web): finalize copy accessibility and error states` | Polish |
| 41 | api | `chore(api): add seed script and deployment config` | Release |
| 42 | web | `chore(web): add production env config and build fixes` | Release |

## Verification

- Total code commits counted by: `git log --oneline -- web api` (must be >= 32).
- Spread commits across project timeline; avoid end-batched commits.
- Docs commits (`docs:`) are allowed but excluded from the 32.
- Keep TASK-C-/TASK-S- IDs in [task-breakdown.md](task-breakdown.md) for planning; commit scope uses `web`/`api`.

## Related docs

- [repositories-and-git.md](../architecture/repositories-and-git.md)
- [task-breakdown.md](task-breakdown.md)
- [roadmap.md](roadmap.md)
- [../requirements/grading-checklist.md](../requirements/grading-checklist.md)
