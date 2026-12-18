import { z } from "zod";

// Validates the environment variables at startup. Each one is added by the task that first uses it.
// - MONGODB_URI: any non-empty text
// - CLIENT_ORIGIN: a full web address; only its origin is kept, so a trailing slash does no harm
const envSchema = z.object({
  MONGODB_URI: z.string().trim().min(1),
  CLIENT_ORIGIN: z.url().transform((url) => new URL(url).origin),
});

const result = envSchema.safeParse(process.env);
if (!result.success) {
  throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
}

export const env = result.data;
