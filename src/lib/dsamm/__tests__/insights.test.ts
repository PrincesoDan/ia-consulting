import { describe, expect, it } from "vitest";
import { buildMiniProjects, recommendActions } from "../recommendations";
import { buildSwot } from "../swot";
import { getDimensions, getQuestions } from "../library";
import { scoreAssessment } from "../scoring";
import type { Answers, AssessmentResult, Stage } from "../types";

function resultWith(stage: Stage, levelsByDim: Record<string, 1 | 2 | 3 | 4 | 5>, fallback: 1 | 2 | 3 | 4 | 5 = 4): AssessmentResult {
  const questions = getQuestions(stage).filter((q) => !q.industries);
  const answers: Answers = Object.fromEntries(questions.map((q) => [q.id, levelsByDim[q.dimensionId] ?? fallback]));
  return scoreAssessment({ stage, questions, responses: { r: answers } });
}

describe("recommendActions", () => {
  it("has catalogue entries for every dimension of every stage", () => {
    for (const stage of ["discovery", "deep-dive"] as const) {
      const result = resultWith(stage, {}, 1);
      const dims = new Set(recommendActions(result, 99).map((r) => r.dimensionId));
      for (const d of getDimensions(stage)) expect(dims.has(d.id), d.id).toBe(true);
    }
  });

  it("orders actions by priority and respects the limit", () => {
    const result = resultWith("discovery", { data: 1, strategy: 2 }, 3);
    const recs = recommendActions(result, 3);
    expect(recs).toHaveLength(3);
    expect(recs[0].dimensionId).toBe("data");
    for (let i = 1; i < recs.length; i++) expect(recs[i - 1].priority).toBeGreaterThanOrEqual(recs[i].priority);
  });

  it("skips dimensions already at target with low risk", () => {
    const result = resultWith("discovery", {}, 5);
    expect(recommendActions(result, 10)).toHaveLength(0);
  });
});

describe("buildMiniProjects", () => {
  it("proposes at most five projects for the riskiest dimensions", () => {
    const result = resultWith("deep-dive", {}, 1);
    const projects = buildMiniProjects(result);
    expect(projects.length).toBeGreaterThan(0);
    expect(projects.length).toBeLessThanOrEqual(5);
    for (const p of projects) {
      expect(p.weeks).toBeGreaterThan(0);
      expect(p.successMeasure.length).toBeGreaterThan(0);
    }
  });

  it("returns none for a fully mature organisation", () => {
    expect(buildMiniProjects(resultWith("deep-dive", {}, 5))).toHaveLength(0);
  });
});

describe("buildSwot", () => {
  it("classifies strong and weak dimensions and carries external opportunities", () => {
    const result = resultWith("discovery", { data: 1, literacy: 5 }, 3);
    const swot = buildSwot(result, ["Automate invoice matching"]);
    expect(swot.strengths.join(" ")).toMatch(/AI Literacy/);
    expect(swot.weaknesses.join(" ")).toMatch(/Data/);
    expect(swot.opportunities).toContain("Automate invoice matching");
    expect(swot.threats.join(" ")).toMatch(/Data/);
  });

  it("never returns an empty quadrant", () => {
    const swot = buildSwot(resultWith("discovery", {}, 3));
    for (const quadrant of Object.values(swot)) expect(quadrant.length).toBeGreaterThan(0);
  });
});
