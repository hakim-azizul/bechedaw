Purpose: Define the Express modular pattern, module list, middleware chain, and service boundaries.

# Backend architecture

## Module layout

```text
src/
├── modules/
│   ├── auth/          { routes, controller, service, model, validation }
│   ├── users/         { routes, controller, service, model, validation }
│   ├── seller-applications/ { routes, controller, service, model, validation }
│   ├── categories/    { routes, controller, service, model, validation }
│   ├── listings/      { routes, controller, service, model, validation }
│   ├── orders/        { routes, controller, service, model, validation }
│   ├── payments/      { routes, controller, service, model, validation }
│   ├── reviews/       { routes, controller, service, model, validation }
│   ├── wishlist/      { routes, controller, service, model, validation }
│   ├── notifications/ { routes, controller, service, model, validation }
│   ├── admin/         { routes, controller, service, model, validation }
│   ├── analytics/     { routes, controller, service, model, validation }
│   └── ai-assistant/  { routes, controller, service, model, validation }
├── middleware/        { verifyJwt, loadUserFromDb, requireRole, requireApprovedSeller, rateLimit }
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
| `model` | Mongoose schema with field definitions from `docs/database/collections/`. |
| `validation` | Zod schemas shared with client where practical. |

## Middleware chain (protected request)

1. `cors` — allow only `CLIENT_ORIGIN`.
2. `express.json()` — except on the webhook route.
3. Raw body parser mounted on `POST /api/payments/webhook` **before** the JSON parser (Q-42, BR-PAY-07).
4. `verifyJwt` — `jose` + JWKS; attaches `sub` and the routing-only `role` claim.
5. `loadUserFromDb` — converts `sub` to `ObjectId`, reads `role`, `sellerStatus`, `isBanned` (Q-40).
6. `requireRole` / `requireApprovedSeller` / `requireNotBanned` — authorize from DB values.
7. `rateLimit` on auth, checkout, and AI routes.
8. Controller → service → model.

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
