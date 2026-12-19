import Stripe from "stripe";
import { env } from "./env.js";

// Never call Stripe inside a database transaction (BR-EXT-01). The timeout keeps a request well within
// the time Vercel allows.
export const stripe = new Stripe(env.STRIPE_SECRET_KEY, { timeout: 15_000 });
