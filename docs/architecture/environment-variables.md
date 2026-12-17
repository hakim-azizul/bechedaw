Purpose: List every environment variable name and provide `.env.example` skeletons for client and server (names only).

# Environment variables

> Q-32 is OPEN: `PAYMENT_CURRENCY` is a **single config value**; verify BDT support in Stripe test mode, fall back to USD. No secret is exposed to the client.

## Server variables

| Name | Purpose |
|---|---|
| `NODE_ENV` | Runtime mode |
| `PORT` | Express port |
| `CLIENT_ORIGIN` | Allowed CORS origin |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `BETTER_AUTH_SECRET` | BetterAuth signing secret |
| `BETTER_AUTH_URL` | BetterAuth base URL (also JWT issuer) |
| `STRIPE_SECRET_KEY` | Stripe secret key (test mode) |
| `STRIPE_WEBHOOK_SECRET` | Webhook signature secret |
| `PAYMENT_SUCCESS_URL` | Frontend redirect target after backend callback |
| `PAYMENT_CURRENCY` | Single currency config value (Q-32 OPEN) |
| `GEMINI_API_KEY` | Gemini API key |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud |
| `CLOUDINARY_API_KEY` | Cloudinary key |
| `CLOUDINARY_API_SECRET` | Cloudinary secret |
| `CLOUDINARY_PRIVATE_FOLDER` | Folder for NID documents |

## Client variables

| Name | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | Express base URL |
| `NEXT_PUBLIC_SITE_URL` | Public site URL |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Public image delivery only |

## `.env.example` — server

```dotenv
NODE_ENV=
PORT=
CLIENT_ORIGIN=
MONGODB_URI=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
PAYMENT_SUCCESS_URL=
PAYMENT_CURRENCY=
GEMINI_API_KEY=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CLOUDINARY_PRIVATE_FOLDER=
```

## `.env.example` — client

```dotenv
NEXT_PUBLIC_API_URL=
NEXT_PUBLIC_SITE_URL=
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
```

## Related docs

- [security.md](security.md)
- [deployment.md](deployment.md)
- [../requirements/deployment-requirements.md](../requirements/deployment-requirements.md)
