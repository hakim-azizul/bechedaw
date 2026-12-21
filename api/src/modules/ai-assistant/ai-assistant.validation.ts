import { z } from "zod";

// Validates POST /api/ai/chat. An empty message is let through here, because the route answers it
// with its own error code.
// - conversationId: from the previous answer, so that the assistant remembers what was said
export const chatSchema = z.strictObject({
  message: z.string().trim().max(500, "Use at most 500 characters."),
  conversationId: z.string().regex(/^[\w-]{1,500}$/, "Unknown conversation.").optional(),
});

// Validates the answer of the AI model. The same schema is sent to the model, so it knows the shape.
export const answerSchema = z.object({
  reply: z.string().trim().min(1).describe("The answer to the user, in plain text"),
  listingIds: z.array(z.string()).describe("The listingId of every listing that meets all limits of the user, best first, at most 6. Empty when none does."),
  alternativeIds: z.array(z.string()).describe("Only when listingIds is empty: the listingId of the closest alternatives, best first, at most 3."),
});

export type ChatInput = z.infer<typeof chatSchema>;
