import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod";

export const CLAUDE_MODEL = "claude-opus-5-5";

/** The LLM is optional: without credentials (or with DSAMM_LLM=off) every feature uses its deterministic fallback. */
export function isLlmEnabled(): boolean {
  if (process.env.DSAMM_LLM === "off") return false;
  return Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
}

let client: Anthropic | null = null;
function getClient(): Anthropic {
  client ??= new Anthropic();
  return client;
}

export class LlmUnavailableError extends Error {}

/**
 * One structured call to Claude. Uses server-side refusal fallback so a classifier false
 * positive degrades to another model instead of failing the consultant's meeting.
 */
export async function callStructured<Schema extends z.ZodType>(
  system: string,
  user: string,
  schema: Schema,
): Promise<z.infer<Schema>> {
  if (!isLlmEnabled()) throw new LlmUnavailableError("LLM disabled or no credentials configured.");
  const response = await getClient().beta.messages.parse({
    model: CLAUDE_MODEL,
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "medium", format: betaZodOutputFormat(schema) },
    system,
    messages: [{ role: "user", content: user }],
  });
  if (response.stop_reason === "refusal") throw new LlmUnavailableError("The model declined this request.");
  if (response.stop_reason === "max_tokens") throw new LlmUnavailableError("The model response was truncated.");
  if (response.parsed_output == null) throw new LlmUnavailableError("The model returned no structured output.");
  return response.parsed_output as z.infer<Schema>;
}
