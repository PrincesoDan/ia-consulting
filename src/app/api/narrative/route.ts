import { assess } from "@/lib/dsamm/assess";
import { NarrativeRequestSchema } from "@/lib/dsamm/schemas";
import { parseJson } from "@/lib/server/http";
import { generateNarrative } from "@/lib/server/narrative";

export const maxDuration = 60;

/**
 * Re-scores on the server from raw answers (never trusts a client-sent score), then drafts
 * the narrative. Free text arrives already tokenised by the browser.
 */
export async function POST(request: Request): Promise<Response> {
  const parsed = await parseJson(request, NarrativeRequestSchema);
  if (!parsed.ok) return parsed.response;
  const { context, ...input } = parsed.data;
  const result = assess(input);
  return Response.json({ result, narrative: await generateNarrative(result, context) });
}
