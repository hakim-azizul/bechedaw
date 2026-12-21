import { setTimeout as wait } from "node:timers/promises";
import { z } from "zod";
import { HttpError } from "../middleware/errors.js";
import { env } from "./env.js";

const URL = "https://generativelanguage.googleapis.com/v1beta/interactions";
const MODEL = "gemini-3.5-flash-lite";
const BACKUP_MODEL = "gemini-3.1-flash-lite"; // has its own free limit
const RETRY_DELAYS = [1000, 2000]; // in ms, before asking an overloaded model again
const TRY_MS = 10_000; // the longest wait for one try
const TOTAL_MS = 30_000; // the longest wait for all tries together

// Validates the parts of Gemini's answer that we use: the steps, of which the last "model_output"
// holds the text. Other fields are ignored.
const interactionSchema = z.object({
  status: z.literal("completed"),
  steps: z.array(
    z.object({ type: z.string(), content: z.array(z.object({ text: z.string().optional() })).optional() }),
  ),
});

type Question = { instruction: string; input: string };

// Asks Gemini one question and returns its answer in the shape of `schema`. Every failure becomes a
// 502, within TOTAL_MS, so the visitor never gets a 504 from Vercel.
export async function askGemini<T extends z.ZodType>(schema: T, { instruction, input }: Question) {
  const end = Date.now() + TOTAL_MS;
  try {
    const key = env.GEMINI_API_KEY;
    if (!key) throw new Error("GEMINI_API_KEY is not set.");
    const body = {
      system_instruction: instruction,
      input,
      store: false, // Google does not have to keep the chat, because we send its history ourselves
      response_format: { type: "text", mime_type: "application/json", schema: z.toJSONSchema(schema) },
    };
    const askMain = () => send(key, { model: MODEL, generation_config: { thinking_level: "low" }, ...body });
    let res = await askMain();
    for (const delay of RETRY_DELAYS) {
      // Always leaves enough time for this try and for the backup.
      if (res.status !== 503 || Date.now() + delay + 2 * TRY_MS > end) break;
      await wait(delay);
      res = await askMain();
    }
    // Over its limit, still overloaded or too slow: try the other model, once. It gets no thinking level, because
    // Google does not document "low" for it.
    if ([429, 503, 504].includes(res.status)) {
      console.warn(`${MODEL} answered ${res.status}, trying ${BACKUP_MODEL}`);
      res = await send(key, { model: BACKUP_MODEL, ...body });
    }
    if (!res.ok) throw new Error(`Gemini answered ${res.status}: ${await res.text()}`);

    const { steps } = interactionSchema.parse(await res.json());
    const content = steps.findLast(({ type }) => type === "model_output")?.content ?? [];
    const text = content.map((part) => part.text ?? "").join("");
    return schema.parse(JSON.parse(text));
  } catch (err) {
    console.error(err);
    throw new HttpError(502, "ERR_AI_PROVIDER", "The assistant is unavailable right now. Please try again.");
  }
}

// A try that takes too long counts as a 504.
function send(key: string, body: object) {
  return fetch(URL, {
    method: "POST",
    headers: { "x-goog-api-key": key, "Content-Type": "application/json", "Api-Revision": "2026-05-20" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TRY_MS),
  }).catch((err) => {
    if (err.name !== "TimeoutError") throw err;
    return new Response("No answer in time.", { status: 504 });
  });
}
