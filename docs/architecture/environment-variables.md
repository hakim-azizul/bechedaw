Purpose: List every environment variable name and provide `.env.example` skeletons for client and server (names only).

# Environment variables

> Q-32 is OPEN: `PAYMENT_CURRENCY` is a single config value; verify BDT support in Stripe test mode, fall back to USD. No secret is exposed to the client.

## API variables (`api/` project, `api/.env`)

| Name | Purpose |
|---|---|
| `NODE_ENV` | Runtime mode |
| `PORT` | Express port |
| `CLIENT_ORIGIN` | Exact web origin: allowed CORS origin, BetterAuth trusted origin, and base of the payment cancel URL |
| `API_URL` | This API's own public URL: base of the Stripe callback URL and of the JWKS URL (Q-83) |
| `MONGODB_URI` | MongoDB Atlas connection string. The string does not need a database name |
| `MONGODB_DB` | Database name, default `bechedaw`. Not set on Vercel; local development uses `bechedaw-dev` (Q-95) |
| `BETTER_AUTH_SECRET` | BetterAuth signing secret |
| `BETTER_AUTH_URL` | BetterAuth base URL and JWT issuer. Must be the **web** origin, because auth is proxied (Q-83) |
| `BETTER_AUTH_AUDIENCE` | JWT audience expected by Express verification |
| `STRIPE_SECRET_KEY` | Stripe secret key (test mode) |
| `STRIPE_WEBHOOK_SECRET` | Webhook signature secret |
| `PAYMENT_SUCCESS_URL` | Frontend redirect target after backend callback |
| `PAYMENT_CURRENCY` | Single currency config value (Q-32 OPEN) |
| `PAYMENT_CURRENCY_EXPONENT` | Minor-unit exponent for `PAYMENT_CURRENCY` (e.g. 2 for USD/BDT); used by money helper (Q-71b) |
| `CHECKOUT_SESSION_TTL_MIN` | Checkout session TTL minutes (constant 31, Q-62) |
| `GEMINI_API_KEY` | Gemini API key |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud |
| `CLOUDINARY_API_KEY` | Cloudinary key |
| `CLOUDINARY_API_SECRET` | Cloudinary secret |
| `CLOUDINARY_PRIVATE_FOLDER` | Folder for NID documents |
| `TRUST_PROXY` | Proxy trust setting for Express (required on Vercel, Q-86) |
| `RATE_LIMIT_STORE` | Rate-limit store; must be MongoDB-backed in production (Q-86) |

## Web variables (`web/` project, `web/.env.local`)

| Name | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | Express base URL; also the target of the `/api/auth/*` proxy (Q-83) |
| `NEXT_PUBLIC_SITE_URL` | Public site URL |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Public image delivery only |

## `.env.example` - server

```dotenv
NODE_ENV=
PORT=
CLIENT_ORIGIN=
API_URL=
MONGODB_URI=
MONGODB_DB=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=
BETTER_AUTH_AUDIENCE=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
PAYMENT_SUCCESS_URL=
PAYMENT_CURRENCY=
PAYMENT_CURRENCY_EXPONENT=
CHECKOUT_SESSION_TTL_MIN=31
GEMINI_API_KEY=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CLOUDINARY_PRIVATE_FOLDER=
TRUST_PROXY=
RATE_LIMIT_STORE=
```

## `.env.example` - client

```dotenv
NEXT_PUBLIC_API_URL=
NEXT_PUBLIC_SITE_URL=
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
```


## Per-folder / per-project rules (Q-76)

- `web/.env.local` and `api/.env` hold real values and are never committed.
- `web/.env.example` and `api/.env.example` are committed.
- Each folder has its own .gitignore; because .env* patterns match .env.example, each must include !.env.example.
- Web deployment receives only public vars (NEXT_PUBLIC_*). API deployment receives CORS origin, BetterAuth URL/audience/secret, MongoDB, Stripe, Cloudinary, Gemini secrets, and constants (PAYMENT_CURRENCY, PAYMENT_CURRENCY_EXPONENT, CHECKOUT_SESSION_TTL_MIN, TRUST_PROXY, RATE_LIMIT_STORE).

## Related docs

- [security.md](security.md)
- [deployment.md](deployment.md)
- [../requirements/deployment-requirements.md](../requirements/deployment-requirements.md)
