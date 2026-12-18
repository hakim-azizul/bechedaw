import { z } from "zod";

// Fields that buyers and sellers both send when registering.
// - email: must look like an email and is saved in lowercase
// - password: 6 to 128 characters with at least one uppercase and one lowercase letter
const account = {
  name: z.string().trim().min(1, "Name is required.").max(100),
  email: z.email("Enter a valid email.").toLowerCase(),
  password: z
    .string()
    .min(6, "Use at least 6 characters.")
    .max(128, "Use at most 128 characters.")
    .regex(/[A-Z]/, "Add an uppercase letter.")
    .regex(/[a-z]/, "Add a lowercase letter."),
};

// Validates POST /api/auth/register. `intent` decides which of the two shapes applies:
// "sell" also needs a business name. strictObject rejects unknown fields such as `role`.
export const registerSchema = z.discriminatedUnion("intent", [
  z.strictObject({ ...account, intent: z.literal("buy") }),
  z.strictObject({
    ...account,
    intent: z.literal("sell"),
    businessName: z.string().trim().min(1, "Business name is required.").max(100),
  }),
]);

// Validates POST /api/auth/login. It only checks that both values are present and readable;
// password rules are not repeated here, because a wrong password must simply fail to log in.
export const loginSchema = z.strictObject({
  email: z.email("Enter a valid email.").toLowerCase(),
  password: z.string().min(1, "Password is required."),
});

export type RegisterInput = z.infer<typeof registerSchema>;
