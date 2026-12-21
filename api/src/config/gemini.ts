import { setTimeout as wait } from "node:timers/promises";
import { z } from "zod";
import { HttpError } from "../middleware/errors.js";
import { env } from "./env.js";

const URL = "https://generativelanguage.googleapis.com/v1beta/interactions";
const MODEL = "gemini-3.5-flash-lite";
const BACKUP_MODEL = "gemini-3.1-flash-lite"; // has its own free limit
const RETRY_DELAYS = [1000, 2000]; // in ms, before asking an overloaded model again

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
// 502. The slowest case is 4 tries of 25 seconds plus 3 seconds of waiting, far below Vercel's limit of
// 300 seconds, so the visitor never gets a 504.
export async function askGemini<T extends z.ZodType>(schema: T, { instruction, input, conversationId }: Question) {
  try {
    const key = env.GEMINI_API_KEY;
    if (!key) throw new Error("GEMINI_API_KEY is not set.");
    const body = {
      system_instruction: instruction,
      input,
      previous_interaction_id: conversationId,
      response_format: { type: "text", mime_type: "application/json", schema: z.toJSONSchema(schema) },
    };
    const askMain = () => send(key, { model: MODEL, generation_config: { thinking_level: "low" }, ...body });
    let res = await askMain();
    for (const delay of RETRY_DELAYS) {
      if (res.status !== 503) break;
      await wait(delay);
      res = await askMain();
    }
    // Over its limit or still overloaded: try the other model, once. It gets no thinking level, because
    // Google does not document "low" for it.
    if (res.status === 429 || res.status === 503) {
      console.warn(`${MODEL} answered ${res.status}, trying ${BACKUP_MODEL}`);
      res = await send(key, { model: BACKUP_MODEL, ...body });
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
