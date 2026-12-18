Purpose: Break down implementation work into trackable tasks mapped to the monorepo commit plan (Q-76).

# Task breakdown

> IDs kept as TASK-C-* (client/web role) and TASK-S-* (server/api role) for continuity; all work lands in one repo (`web/`, `api/`).

## Tasks

| ID | Track | Task | Commit plan refs |
|---|---|---|---|
| TASK-S-01 | api | Initialize Express TS project, env config, Mongo connection | #1-#2 |
| TASK-S-02 | api | Core middleware/error envelope/validation | #3, #37 |
| TASK-S-03 | api | BetterAuth adapter/JWKS/JWT verify/DB user resolution | #7-#8 |
| TASK-S-04 | api | Categories + listings CRUD/search/filter/sort/pagination | #11-#13 |
| TASK-S-05 | api | Seller applications/approval/ban propagation | #16, #29 |
| TASK-S-06 | api | Orders/reservations/Stripe checkout/callback/webhook | #20-#22, #39 |
| TASK-S-07 | api | Reviews/wishlist/notifications/uploads/AI/aggregations | #27, #31, #33, #35 |
| TASK-S-08 | api | Seed/deploy config | #41 |
| TASK-C-01 | web | Initialize Next.js, theme, layout/nav/footer | #4-#6 |
| TASK-C-02 | web | Auth pages/session/route guards/dashboard shell | #9-#10, #38 |
| TASK-C-03 | web | Home/categories/browse/detail pages | #14-#15 |
| TASK-C-04 | web | Seller application/status/listing management | #17, #19 |
| TASK-C-05 | web | Checkout/payment result/orders/sales flows | #23-#26 |
| TASK-C-06 | web | Reviews/wishlist/notifications/admin dashboards | #28, #30 |
| TASK-C-07 | web | Stats/AI chat/uploads/polish/build | #32, #34, #36, #40, #42 |

## Related docs

- [commit-plan.md](commit-plan.md)
- [roadmap.md](roadmap.md)
- [../architecture/repositories-and-git.md](../architecture/repositories-and-git.md)
