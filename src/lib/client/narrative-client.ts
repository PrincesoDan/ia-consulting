"use client";

import { anonymise, deanonymise, type TokenMapping } from "@/lib/dsamm/anonymise";
import type { AssessmentInput } from "@/lib/dsamm/schemas";
import type { Narrative } from "@/lib/server/narrative";

export interface PrivacyNames {
  orgNames: string[];
  personNames: string[];
}

export interface NarrativeFreeText {
  industry?: string;
  successMeasures?: string;
  notes?: string;
  opportunities?: string[];
}

function restore(narrative: Narrative, mapping: TokenMapping): Narrative {
  const r = (text: string): string => deanonymise(text, mapping);
  return {
    ...narrative,
    executiveSummary: r(narrative.executiveSummary),
    keyFindings: narrative.keyFindings.map(r),
    dimensionNarratives: narrative.dimensionNarratives.map((d) => ({ ...d, text: r(d.text) })),
    suggestedActions: narrative.suggestedActions.map(r),
  };
}

/**
 * Tokenises the client's name, people and contact details in the browser, so the server and
 * the LLM only ever see placeholders; the real names are restored locally for the report.
 */
export async function requestNarrative(
  input: AssessmentInput,
  text: NarrativeFreeText,
  names: PrivacyNames,
): Promise<Narrative> {
  const org = names.orgNames.find((n) => n.trim()) ?? "the organisation";
  let mapping: TokenMapping = {};
  const tokenise = (value: string | undefined): string | undefined => {
    if (!value) return value;
    const out = anonymise(value, names, mapping);
    mapping = out.mapping;
    return out.text;
  };

  const orgLabel = tokenise(org) ?? "the organisation";
  const body = {
    ...input,
    context: {
      orgLabel,
      industry: text.industry,
      successMeasures: tokenise(text.successMeasures),
      notes: tokenise(text.notes),
      opportunities: text.opportunities?.map((o) => tokenise(o) ?? o),
    },
  };

  const response = await fetch("/api/narrative", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`Narrative request failed (${response.status}).`);
  const data = (await response.json()) as { narrative: Narrative };
  return restore(data.narrative, mapping);
}
