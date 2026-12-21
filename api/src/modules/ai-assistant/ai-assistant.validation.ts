import { z } from "zod";

// Validates one chat message: spaces around it are removed, then at most 500 characters.
const text = z.string().trim().max(500, "Use at most 500 characters.");

// Validates POST /api/ai/chat. An empty message is let through here, because the route answers it
// with its own error code.
// - history: the last messages before this one, oldest first, so that the assistant knows what was said.
//   It comes from the browser, so anyone can change it: the model gets it as data only
export const chatSchema = z.strictObject({
  message: text,
  history: z.array(z.strictObject({ role: z.enum(["user", "assistant"]), text })).max(6).default([]),
});

// Validates the answer of the AI model. The same schema is sent to the model, so it knows the shape.
export const answerSchema = z.object({
  reply: z.string().trim().min(1).describe("The answer to the user, in plain text"),
  listingIds: z.array(z.string()).describe("The listingId of every listing that meets all limits of the user, best first, at most 6. Empty when none does."),
  alternativeIds: z.array(z.string()).describe("Only when listingIds is empty: the listingId of the closest alternatives, best first, at most 3."),
});

export type ChatInput = z.infer<typeof chatSchema>;
