import { z } from "zod";

// Validates a full web address and keeps only its origin, so a trailing slash does no harm.
const originSchema = z.url().transform((url) => new URL(url).origin);

// Validates the environment variables at startup; only a Stripe test key is accepted, so no real money is taken.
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
