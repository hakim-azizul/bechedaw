import { z } from "zod";
import { imageSchema } from "@/lib/upload";

// Fields that buyers and sellers both fill in. The same rules run again in the API.
// - password: 6 to 128 characters with at least one uppercase and one lowercase letter
const account = {
  name: z.string().trim().min(1, "Name is required.").max(100, "Use at most 100 characters."),
  email: z.email("Enter a valid email."),
  password: z
    .string()
    .min(6, "Use at least 6 characters.")
    .max(128, "Use at most 128 characters.")
    .regex(/[A-Z]/, "Add an uppercase letter.")
    .regex(/[a-z]/, "Add a lowercase letter."),
  profileImage: imageSchema,
};

// Validates the register form before anything is sent. `intent` decides which shape applies:
// "sell" also needs a business name.
export const registerFormSchema = z.discriminatedUnion("intent", [
  z.object({ ...account, intent: z.literal("buy") }),
  z.object({
    ...account,
    intent: z.literal("sell"),
    businessName: z
      .string()
      .trim()
      .min(1, "Business name is required.")
      .max(100, "Use at most 100 characters."),
  }),
]);
