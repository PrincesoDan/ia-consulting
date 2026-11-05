import { ALL_DIMENSIONS } from "./dimensions";
import { getDimensions } from "./library";
import type {
  AssessmentResult,
  Dimension,
  DimensionResult,
  Level,
  Question,
  QuestionAggregate,
  ReadinessBand,
  RespondentAnswers,
  RiskLevel,
  Stage,
  Targets,
} from "./types";

/** Every tunable constant of the scoring model lives here so it can be calibrated after trials. */
export const SCORING = {
  /** A critical dimension below this score caps overall readiness at "Emerging". */
  weakestLinkThreshold: 2.0,
  /** Respondent spread (std-dev, in levels) at which a question is flagged as disputed. */
  disagreementSpread: 1.0,
  /** Coverage below this bumps risk by one level: we cannot vouch for what we did not hear. */
  lowCoverage: 0.5,
  /** Ambition assumed when no To-Be target was agreed: "Managed" is a sound AI-ready baseline. */
  defaultTarget: 4 as Level,
  riskFactor: { low: 1, medium: 2, high: 3, critical: 4 } satisfies Record<RiskLevel, number>,
  bands: [
    { min: 80, band: "Ready" },
    { min: 60, band: "Ready with caveats" },
    { min: 40, band: "Emerging" },
    { min: 0, band: "Not ready" },
  ] satisfies { min: number; band: ReadinessBand }[],
} as const;

const RISK_ORDER: RiskLevel[] = ["low", "medium", "high", "critical"];

export function levelToIndex(score: number): number {
  return round(((score - 1) / 4) * 100);
}

export function bandFor(index: number | null): ReadinessBand {
  if (index === null) return "Insufficient data";
  return SCORING.bands.find((b) => index >= b.min)?.band ?? "Not ready";
}

function bumpRisk(risk: RiskLevel): RiskLevel {
  return RISK_ORDER[Math.min(RISK_ORDER.indexOf(risk) + 1, RISK_ORDER.length - 1)];
}

/** Risk from score, made one level worse for weak critical dimensions and for thin evidence. */
export function riskFor(score: number | null, critical: boolean, coverage: number): RiskLevel {
  if (score === null) return "high";
  let risk: RiskLevel = score < 2 ? "critical" : score < 2.75 ? "high" : score < 3.5 ? "medium" : "low";
  if (critical && risk !== "low") risk = bumpRisk(risk);
  if (coverage < SCORING.lowCoverage) risk = bumpRisk(risk);
  return risk;
}

function mean(values: number[]): number {
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

function populationStdDev(values: number[]): number {
  if (values.length < 2) return 0;
  const m = mean(values);
  return Math.sqrt(mean(values.map((v) => (v - m) ** 2)));
}

function round(value: number, decimals: number = 1): number {
  const f = 10 ** decimals;
  return Math.round(value * f) / f;
}

/** Collapses several stakeholders' answers into one aggregate per question. */
export function aggregateResponses(responses: RespondentAnswers): Record<string, QuestionAggregate> {
  const byQuestion: Record<string, { levels: number[]; dontKnow: number }> = {};
  for (const answers of Object.values(responses)) {
    for (const [questionId, answer] of Object.entries(answers)) {
      const entry = (byQuestion[questionId] ??= { levels: [], dontKnow: 0 });
      if (answer === null) entry.dontKnow += 1;
      else entry.levels.push(answer);
    }
  }
  return Object.fromEntries(
    Object.entries(byQuestion).map(([questionId, { levels, dontKnow }]) => [
      questionId,
      {
        score: levels.length ? mean(levels) : null,
        answeredBy: levels.length,
        dontKnow,
        spread: populationStdDev(levels),
      },
    ]),
  );
}

function scoreDimension(
  dimension: Dimension,
  questions: Question[],
  aggregates: Record<string, QuestionAggregate>,
  target: Level | null,
): DimensionResult {
  const answered = questions.filter((question) => aggregates[question.id]?.score != null);
  const coverage = questions.length ? answered.length / questions.length : 0;
  const totalWeight = answered.reduce((sum, question) => sum + question.weight, 0);
  const score = answered.length
    ? answered.reduce((sum, question) => sum + aggregates[question.id].score! * question.weight, 0) / totalWeight
    : null;

  const disagreements = answered
    .filter((question) => aggregates[question.id].spread >= SCORING.disagreementSpread)
    .map((question) => question.text);

  const risk = riskFor(score, dimension.critical, coverage);
  const effectiveTarget = target ?? SCORING.defaultTarget;
  const gapForPriority = score === null ? effectiveTarget - 1 : Math.max(0, effectiveTarget - score);
  const priority = round(gapForPriority * dimension.weight * SCORING.riskFactor[risk], 2);

  const reasons: string[] = [];
  if (score === null) reasons.push("No answers yet — risk assumed high until evidence is gathered.");
  else reasons.push(`Average maturity ${round(score, 2)} / 5 across ${answered.length} of ${questions.length} questions.`);
  if (dimension.critical) reasons.push("Critical dimension: weakness here commonly causes AI projects to fail.");
  if (score !== null && coverage < SCORING.lowCoverage) reasons.push("Less than half the questions answered — low confidence.");
  if (disagreements.length) reasons.push(`Stakeholders disagree on ${disagreements.length} question(s).`);
  if (target !== null && score !== null) reasons.push(`To-Be target ${target}: gap of ${round(target - score, 2)} level(s).`);

  return {
    dimensionId: dimension.id,
    name: dimension.name,
    score: score === null ? null : round(score, 2),
    index: score === null ? null : levelToIndex(score),
    coverage: round(coverage, 2),
    risk,
    target,
    gap: target === null || score === null ? null : round(target - score, 2),
    priority,
    disagreements,
    reasons,
  };
}

export interface ScoreInput {
  stage: Stage;
  questions: Question[];
  responses: RespondentAnswers;
  targets?: Targets;
}

/** Deterministic, explainable scoring. The LLM never changes these numbers. */
export function scoreAssessment(input: ScoreInput): AssessmentResult {
  const aggregates = aggregateResponses(input.responses);
  const dimensions = getDimensions(input.stage).map((dimension) =>
    scoreDimension(
      dimension,
      input.questions.filter((question) => question.dimensionId === dimension.id),
      aggregates,
      input.targets?.[dimension.id] ?? null,
    ),
  );

  const weightOf = (id: string): number => ALL_DIMENSIONS.find((d) => d.id === id)?.weight ?? 1;
  const scored = dimensions.filter((d) => d.index !== null);
  const scoredWeight = scored.reduce((sum, d) => sum + weightOf(d.dimensionId), 0);
  const overallIndex = scored.length
    ? round(scored.reduce((sum, d) => sum + d.index! * weightOf(d.dimensionId), 0) / scoredWeight)
    : null;

  const reasons: string[] = [];
  let band = bandFor(overallIndex);
  let capped = false;
  const weakLinks = dimensions.filter((d) => {
    const dim = ALL_DIMENSIONS.find((x) => x.id === d.dimensionId);
    return dim?.critical && d.score !== null && d.score < SCORING.weakestLinkThreshold;
  });
  if (weakLinks.length && (band === "Ready" || band === "Ready with caveats")) {
    band = "Emerging";
    capped = true;
    reasons.push(
      `Readiness capped at "Emerging" because critical dimension(s) ${weakLinks
        .map((d) => d.name)
        .join(", ")} scored below ${SCORING.weakestLinkThreshold}.`,
    );
  }

  const totalQuestions = input.questions.length;
  const answeredQuestions = input.questions.filter((question) => aggregates[question.id]?.score != null).length;
  const coverage = totalQuestions ? round(answeredQuestions / totalQuestions, 2) : 0;

  if (overallIndex !== null) {
    reasons.unshift(`Weighted readiness index ${overallIndex} / 100 from ${scored.length} scored dimension(s).`);
  }
  const top = [...dimensions].sort((a, b) => b.priority - a.priority)[0];
  if (top && overallIndex !== null) reasons.push(`Highest-priority area: ${top.name} (${top.risk} risk).`);

  return { stage: input.stage, dimensions, overallIndex, band, capped, coverage, reasons };
}
