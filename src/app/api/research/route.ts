import { ResearchRequestSchema } from "@/lib/dsamm/schemas";
import { parseJson } from "@/lib/server/http";
import { researchCompany } from "@/lib/server/research";
import { UnsafeUrlError } from "@/lib/server/safe-url";

export const maxDuration = 60;

/** Stage 2: AI-assisted public web research on a prospective client. */
export async function POST(request: Request): Promise<Response> {
  const parsed = await parseJson(request, ResearchRequestSchema);
  if (!parsed.ok) return parsed.response;
  try {
    return Response.json(await researchCompany(parsed.data.url));
  } catch (error: unknown) {
    const status = error instanceof UnsafeUrlError ? 400 : 502;
    const message = error instanceof Error ? error.message : "Research failed.";
    return Response.json({ error: message }, { status });
  }
}
