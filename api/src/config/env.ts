import { z } from "zod";

// Validates a full web address and keeps only its origin, so a trailing slash does no harm.
const originSchema = z.url().transform((url) => new URL(url).origin);

// Validates the environment variables at startup. Each one is added by the task that first uses it.
// - MONGODB_DB: optional; production uses the default, local development sets its own database
// - API_URL: the public address of this API, where the public token keys are downloaded from
// - BETTER_AUTH_SECRET: at least 32 characters, because it signs cookies and encrypts the JWT key
// - STRIPE_SECRET_KEY: only a test key is accepted, because this project must never take real money
// - STRIPE_WEBHOOK_SECRET: proves that a webhook call really comes from Stripe
// - PAYMENT_SUCCESS_URL: the web page that shows the result of a payment
// - GEMINI_API_KEY: optional; without it only the AI assistant is unavailable (Q-114)
// - CHECKOUT_SESSION_TTL_MIN: how long Stripe's payment page stays open. Stripe allows 30 minutes to 24 hours
// - PAYMENT_CURRENCY, PAYMENT_CURRENCY_EXPONENT: optional; the default is BDT, which has 2 decimals
const envSchema = z.object({
  MONGODB_URI: z.string().trim().min(1),
  MONGODB_DB: z.string().trim().min(1).default("bechedaw"),
  CLIENT_ORIGIN: originSchema,
  API_URL: originSchema,
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: originSchema,
  BETTER_AUTH_AUDIENCE: z.string().trim().min(1),
  CLOUDINARY_CLOUD_NAME: z.string().trim().min(1),
  CLOUDINARY_API_KEY: z.string().trim().min(1),
  CLOUDINARY_API_SECRET: z.string().trim().min(1),
  STRIPE_SECRET_KEY: z.string().trim().startsWith("sk_test_", "Use a Stripe test key (sk_test_...)."),
  STRIPE_WEBHOOK_SECRET: z.string().trim().startsWith("whsec_"),
  PAYMENT_SUCCESS_URL: z.url(),
  GEMINI_API_KEY: z.string().trim().optional(),
  PAYMENT_CURRENCY: z.string().trim().toLowerCase().length(3).default("bdt"),
  PAYMENT_CURRENCY_EXPONENT: z.coerce.number().int().min(0).max(3).default(2),
  CHECKOUT_SESSION_TTL_MIN: z.coerce.number().int().min(31).max(1439).default(31),
});

const result = envSchema.safeParse(process.env);
if (!result.success) {
  throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
}

export const env = result.data;
