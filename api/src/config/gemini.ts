import { z } from "zod";
import { HttpError } from "../middleware/errors.js";
import { env } from "./env.js";

const URL = "https://generativelanguage.googleapis.com/v1beta/interactions";
const MODEL = "gemini-3.5-flash-lite";
const BACKUP_MODEL = "gemini-helium"; // has its own, much smaller, free limit

// Validates the parts of Gemini's answer that we use: its id and the steps, of which the last
// "model_output" holds the text. Other fields are ignored.
const interactionSchema = z.object({
  id: z.string(),
  status: z.literal("completed"),
  steps: z.array(
    z.object({ type: z.string(), content: z.array(z.object({ text: z.string().optional() })).optional() }),
  ),
});

type Question = { instruction: string; input: string; conversationId?: string };

// Asks Gemini one question and returns its answer in the shape of `schema`. Every failure becomes a
// 502, and the timeout is far below Vercel's limit, so the visitor never gets a 504.
export async function askGemini<T extends z.ZodType>(schema: T, { instruction, input, conversationId }: Question) {
  try {
    if (!env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY is not set.");
    const body = {
      system_instruction: instruction,
      input,
      previous_interaction_id: conversationId,
      generation_config: { thinking_level: "low" },
      response_format: { type: "text", mime_type: "application/json", schema: z.toJSONSchema(schema) },
    };
    let res = await send(env.GEMINI_API_KEY, { model: MODEL, ...body });
    // Over its limit or overloaded: try the other model, once.
    if (res.status === 429 || res.status === 503) {
      console.warn(`${MODEL} answered ${res.status}, trying ${BACKUP_MODEL}`);
      res = await send(env.GEMINI_API_KEY, { model: BACKUP_MODEL, ...body });
    }
    if (!res.ok) throw new Error(`Gemini answered ${res.status}: ${await res.text()}`);

    const { id, steps } = interactionSchema.parse(await res.json());
    const content = steps.findLast(({ type }) => type === "model_output")?.content ?? [];
    const text = content.map((part) => part.text ?? "").join("");
    return { conversationId: id, answer: schema.parse(JSON.parse(text)) };
  } catch (err) {
    console.error(err);
    throw new HttpError(502, "ERR_AI_PROVIDER", "The assistant is unavailable right now. Please try again.");
  }
}

function send(key: string, body: object) {
  return fetch(URL, {
    method: "POST",
    headers: { "x-goog-api-key": key, "Content-Type": "application/json", "Api-Revision": "2026-05-20" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(25_000),
  });
}
