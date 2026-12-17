Purpose: Show the runtime components and the request paths through client, API, database, and third-party services.

# System overview

```mermaid
flowchart LR
    Browser --> Next["Next.js App Router (client + route guards)"]
    Next --> API["Express modular API"]
    API --> Auth["BetterAuth + MongoDB adapter + JWT plugin"]
    Auth --> JWKS["JWKS endpoint"]
    API -->|"jose: verify via JWKS"| JWKS
    API --> Mongo[("MongoDB Atlas replica set")]
    API --> Stripe["Stripe Checkout (test mode)"]
    Stripe -->|"callback + webhook"| API
    API --> Cloud["Cloudinary (public images / private documents)"]
    API --> Gemini["Google Gemini (backend proxy only)"]
    API -->|"DB read: role, sellerStatus, isBanned"| Mongo
```

## Request rules

- Protected requests carry a short-lived JWT; Express verifies it against BetterAuth's JWKS with `jose`.
- Authorization uses DB values read by `sub` on every request, never the JWT `role` claim (Q-40).
- Public listing queries are single-collection: `status=approved`, `sellerIsBanned=false`, `deletedAt=null` (Q-07, Q-46, Phase 2 requirement 1).
- All writes that must be atomic run in MongoDB transactions: seller approval, promotion, refund completion (Q-49, Q-42).

## Related docs

- [tech-stack.md](tech-stack.md)
- [frontend-architecture.md](frontend-architecture.md)
- [backend-architecture.md](backend-architecture.md)
- [auth-architecture.md](auth-architecture.md)
- [../database/overview.md](../database/overview.md)
