import { z } from "zod";
import { LEVEL_NAMES } from "@/lib/dsamm/dimensions";
import { buildMiniProjects, recommendActions } from "@/lib/dsamm/recommendations";
import type { AssessmentResult } from "@/lib/dsamm/types";
import { callStructured, isLlmEnabled } from "./claude";

export const NarrativeSchema = z.object({
  executiveSummary: z.string(),
  keyFindings: z.array(z.string()),
  dimensionNarratives: z.array(z.object({ dimensionId: z.string(), text: z.string() })),
  suggestedActions: z.array(z.string()),
});

export type Narrative = z.infer<typeof NarrativeSchema> & { generatedBy: "claude" | "template"; warnings: string[] };

export interface NarrativeContext {
  /** Already tokenised (e.g. "[ORG_1]") by the browser before it reaches the server. */
  orgLabel: string;
  industry?: string;
  successMeasures?: string;
  notes?: string;
  opportunities?: string[];
}

const STAGE_LABEL: Record<AssessmentResult["stage"], string> = {
  "self-check": "self-help maturity check",
  discovery: "initial high-level discovery",
  "deep-dive": "deep-dive assessment",
};

/** Deterministic narrative: always available, and the baseline the LLM version must not contradict. */
export function fallbackNarrative(result: AssessmentResult, context: NarrativeContext): Narrative {
  const ranked = [...result.dimensions].sort((a, b) => b.priority - a.priority);
  const top = ranked.filter((d) => d.priority > 0).slice(0, 3);
  const scored = [...result.dimensions].filter((d) => d.score !== null).sort((a, b) => b.score! - a.score!);
  // Naming a "strongest" area is misleading when scores are flat.
  const strongest = scored.length > 1 && scored[0].score! > scored[scored.length - 1].score! ? scored[0] : undefined;

  const summary =
    result.overallIndex === null
      ? `${context.orgLabel} has not answered enough questions for a readiness score yet.`
      : `Based on the ${STAGE_LABEL[result.stage]}, ${context.orgLabel} scores ${result.overallIndex}/100 on AI readiness ` +
        `("${result.band}").` +
        (top.length ? ` The areas that most threaten an AI initiative are ${top.map((d) => d.name).join(", ")}.` : "") +
        (strongest ? ` Its strongest area is ${strongest.name}.` : "") +
        (result.capped ? " Overall readiness is capped because a critical foundation is weak." : "");

  const keyFindings = [
    ...result.reasons,
    ...top.map((d) => `${d.name}: ${d.risk} risk${d.score !== null ? ` at maturity ${d.score}/5` : ""}.`),
  ];

  return {
    executiveSummary: summary,
    keyFindings,
    dimensionNarratives: result.dimensions.map((d) => ({
      dimensionId: d.dimensionId,
      text:
        d.score === null
          ? `${d.name}: not yet assessed.`
          : `${d.name} is at level ${Math.round(d.score)} (${LEVEL_NAMES[Math.round(d.score)]}), ${d.risk} risk. ${d.reasons.slice(1).join(" ")}`.trim(),
    })),
    suggestedActions: recommendActions(result, 5).map((r) => r.action),
    generatedBy: "template",
    warnings: [],
  };
}

const SYSTEM = `You are a senior AI-readiness consultant writing a draft report for a client.
The scores, risks, recommendations and mini-projects were computed by a deterministic scoring model and are FINAL:
never change, recompute or contradict a number, risk level or band. Explain them in plain business language for a CxO,
connect them to the client's success measures, and keep suggested actions consistent with the supplied recommendations.
Tokens such as [ORG_1] or [PERSON_2] are anonymised placeholders: keep them verbatim and never guess who they are.
Write in British/New Zealand English. Be specific and concise; no filler.`;

/** Narrative via Claude when available, otherwise the deterministic template. Never throws. */
export async function generateNarrative(result: AssessmentResult, context: NarrativeContext): Promise<Narrative> {
  const fallback = fallbackNarrative(result, context);
  if (!isLlmEnabled()) return fallback;

  const payload = {
    stage: result.stage,
    client: context.orgLabel,
    industry: context.industry ?? "unspecified",
    successMeasures: context.successMeasures ?? "not yet agreed",
    consultantNotes: context.notes ?? "",
    publicOpportunities: context.opportunities ?? [],
    result,
    recommendations: recommendActions(result, 8),
    miniProjects: buildMiniProjects(result),
  };
  try {
    const narrative = await callStructured(SYSTEM, `<assessment>\n${JSON.stringify(payload, null, 2)}\n</assessment>`, NarrativeSchema);
    return { ...narrative, generatedBy: "claude", warnings: [] };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "unknown error";
    return { ...fallback, warnings: [`AI narrative unavailable (${message}); showing template narrative.`] };
  }
}
