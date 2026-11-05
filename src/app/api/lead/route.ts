import { LeadRequestSchema } from "@/lib/dsamm/schemas";
import { parseJson } from "@/lib/server/http";

/**
 * Stage 1 lead capture. Forwards to a no-code webhook (Make, Zapier, Power Automate, Sheets…)
 * so there is no database to pay for or secure. Without a webhook the lead is not stored.
 */
export async function POST(request: Request): Promise<Response> {
  const parsed = await parseJson(request, LeadRequestSchema);
  if (!parsed.ok) return parsed.response;

  const webhook = process.env.LEAD_WEBHOOK_URL;
  if (!webhook) {
    return Response.json({ stored: false, message: "Lead capture is not configured; please contact ERA directly." }, { status: 202 });
  }
  const forwarded = await fetch(webhook, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...parsed.data, source: "dsamm-self-check", receivedAt: new Date().toISOString() }),
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);

  if (!forwarded?.ok) return Response.json({ stored: false, message: "Could not record your request right now." }, { status: 502 });
  return Response.json({ stored: true });
}
