import { LEVEL_NAMES } from "./dimensions";
import type { AssessmentResult, Swot } from "./types";

const STRONG = 3.5;
const WEAK = 2.5;

function levelName(score: number): string {
  return LEVEL_NAMES[Math.round(score)] ?? "";
}

/**
 * Deterministic SWOT draft. Internal quadrants (S/W) come from scores; external ones (O/T)
 * from discovery research plus risks the scores expose. Consultants refine it in the report.
 */
export function buildSwot(result: AssessmentResult, externalOpportunities: string[] = []): Swot {
  const strengths: string[] = [];
  const weaknesses: string[] = [];
  const opportunities: string[] = [...externalOpportunities];
  const threats: string[] = [];

  for (const d of result.dimensions) {
    if (d.score === null) {
      weaknesses.push(`${d.name}: no evidence gathered yet.`);
    } else if (d.score >= STRONG) {
      strengths.push(`${d.name}: maturity ${d.score}/5 (${levelName(d.score)}).`);
    } else if (d.score < WEAK) {
      weaknesses.push(`${d.name}: maturity ${d.score}/5 (${levelName(d.score)}).`);
    }

    if (d.gap !== null && d.gap > 0 && d.gap <= 1.5) {
      opportunities.push(`Quick win: close the ${d.gap}-level gap in ${d.name}.`);
    }
    if (d.risk === "critical") threats.push(`Critical risk in ${d.name} could derail an AI project.`);
    if (d.disagreements.length) threats.push(`Stakeholders are not aligned on ${d.name}.`);
  }

  if (result.capped) threats.push("A weak critical foundation caps overall AI readiness.");
  if (result.coverage < 0.5) threats.push("Assessment evidence is thin; findings may change with more input.");

  return {
    strengths: strengths.length ? strengths : ["No dimension is yet at Managed level or above."],
    weaknesses: weaknesses.length ? weaknesses : ["No dimension is below Defined level."],
    opportunities: opportunities.length ? opportunities : ["Use the To-Be targets to identify quick wins."],
    threats: threats.length ? threats : ["No critical risks identified at this stage."],
  };
}
