import { env } from "../../config/env.js";

// We store prices like 1250.50. Stripe wants them in the smallest unit: 125050. Rounding removes
// tiny errors of decimal numbers, such as 19.99 * 100 = 1998.9999999999998.
export function toMinorUnits(amount: number) {
  return Math.round(amount * 10 ** env.PAYMENT_CURRENCY_EXPONENT);
}
