Purpose: Define the Express modular pattern, module list, middleware chain, and service boundaries.

# Backend architecture

## Module layout

```text
src/
├── modules/
│   ├── auth/          { routes, controller, service, validation }
│   ├── users/         { routes, controller, service, model, validation }
│   ├── seller-applications/ { routes, controller, service, model, validation }
│   ├── categories/    { routes, controller, service, model, validation }
│   ├── listings/      { routes, controller, service, model, validation }
│   ├── orders/        { routes, controller, service, model, validation }
│   ├── payments/      { routes, controller, service, model, validation }
│   ├── reviews/       { routes, controller, service, model, validation }
│   ├── wishlist/      { routes, controller, service, validation }
│   ├── notifications/ { routes, controller, service, validation }
│   ├── admin/         { routes, controller, service }
│   ├── analytics/     { routes, controller, service, validation }
│   ├── uploads/       { routes, controller, service, validation }
│   └── ai-assistant/  { routes, controller, service, validation }
├── middleware/        { auth (requireUser, optionalAuth, requireRole, requireApprovedSeller, ownedBy), validate, rateLimit, errors }
├── config/            { env, mongo, stripe, betterAuth, gemini, cloudinary }
├── db/                { transactions.ts, indexes.ts }
└── app.ts             # mounts routers and middleware in order
```

## Layer responsibilities

| Layer | Responsibility |
|---|---|
| `routes` | Method + path + middleware chain; no business logic. |
| `controller` | Parse request, call service, shape response envelope. |
| `service` | Business rules, DB reads/writes, transactions, gateway calls. |
| `model` | TypeScript type and typed collection of the native `mongodb` driver (Q-93); fields from `docs/database/collections/`. |
| `validation` | Zod schemas shared with client where practical. |

A module has a `model` file only when it owns a collection. `admin`, `analytics`, `auth`, `ai-assistant` and `uploads` own none: they read the collections of other modules, and BetterAuth keeps its own ([../database/collections/betterauth-internal.md](../database/collections/betterauth-internal.md)). `wishlist` lives inside `users` ([../database/collections/users.md](../database/collections/users.md)). `notifications` owns a collection, but its typed collection is declared in `notifications.service.ts`. `admin` has no `validation` file, because it reuses the schemas of the modules it reads.

## Middleware chain

The order and each middleware's contract are defined only in [../api/middleware.md](../api/middleware.md). After the chain: controller → service → model.

## Service invariants

- Seller approval, promotion, and refund completion use `withTransaction` on the Atlas replica set ([../database/data-integrity.md](../database/data-integrity.md)).
- Reservation uses one conditional `findOneAndUpdate`; no cron jobs.
- Webhook and callback call the same idempotent service function.
- All AI calls go through the `ai-assistant` service with a key from server env only.

## Related docs

- [system-overview.md](system-overview.md)
- [middleware reference](../api/middleware.md)
- [../database/data-integrity.md](../database/data-integrity.md)
- [../planning/task-breakdown.md](../planning/task-breakdown.md)
