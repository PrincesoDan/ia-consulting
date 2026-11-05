import { describe, expect, it } from "vitest";
import { aggregateResponses, bandFor, levelToIndex, riskFor, scoreAssessment } from "../scoring";
import { getQuestions } from "../library";
import type { Answers, Level } from "../types";

const discovery = getQuestions("discovery").filter((q) => !q.industries);

function answerAll(level: Level | null): Answers {
  return Object.fromEntries(discovery.map((q) => [q.id, level]));
}

describe("levelToIndex", () => {
  it("maps 1..5 onto 0..100", () => {
    expect(levelToIndex(1)).toBe(0);
    expect(levelToIndex(3)).toBe(50);
    expect(levelToIndex(5)).toBe(100);
  });
});

describe("bandFor", () => {
  it.each([
    [null, "Insufficient data"],
    [0, "Not ready"],
    [39.9, "Not ready"],
    [40, "Emerging"],
    [60, "Ready with caveats"],
    [80, "Ready"],
  ] as const)("index %s -> %s", (index, band) => {
    expect(bandFor(index)).toBe(band);
  });
});

describe("riskFor", () => {
  it("grades by score and bumps critical dimensions and low coverage", () => {
    expect(riskFor(4, false, 1)).toBe("low");
    // A mature critical dimension is not a risk just because it is critical.
    expect(riskFor(5, true, 1)).toBe("low");
    expect(riskFor(3, false, 1)).toBe("medium");
    expect(riskFor(3, true, 1)).toBe("high");
    expect(riskFor(2.5, false, 1)).toBe("high");
    expect(riskFor(1.5, false, 1)).toBe("critical");
    expect(riskFor(4, false, 0.4)).toBe("medium");
    expect(riskFor(null, false, 0)).toBe("high");
  });
});

describe("aggregateResponses", () => {
  it("averages respondents, counts don't-knows and measures spread", () => {
    const agg = aggregateResponses({
      ceo: { a: 1, b: null },
      cio: { a: 3, b: null },
      cfo: { a: 5 },
    });
    expect(agg.a.score).toBe(3);
    expect(agg.a.answeredBy).toBe(3);
    expect(agg.a.spread).toBeCloseTo(1.633, 2);
    expect(agg.b.score).toBeNull();
    expect(agg.b.dontKnow).toBe(2);
  });
});

describe("scoreAssessment", () => {
  it("scores all-3 answers at index 50, Emerging", () => {
    const result = scoreAssessment({ stage: "discovery", questions: discovery, responses: { r: answerAll(3) } });
    expect(result.overallIndex).toBe(50);
    expect(result.band).toBe("Emerging");
    expect(result.coverage).toBe(1);
    for (const d of result.dimensions) expect(d.index).toBe(50);
  });

  it("returns Insufficient data and no NaN when nothing is answered", () => {
    const result = scoreAssessment({ stage: "discovery", questions: discovery, responses: {} });
    expect(result.overallIndex).toBeNull();
    expect(result.band).toBe("Insufficient data");
    expect(result.dimensions.every((d) => d.score === null && d.coverage === 0)).toBe(true);
  });

  it("treats all don't-know in a dimension as unscored with low coverage", () => {
    const answers = answerAll(4);
    for (const q of discovery.filter((x) => x.dimensionId === "cyber")) answers[q.id] = null;
    const result = scoreAssessment({ stage: "discovery", questions: discovery, responses: { r: answers } });
    const cyber = result.dimensions.find((d) => d.dimensionId === "cyber")!;
    expect(cyber.score).toBeNull();
    expect(cyber.coverage).toBe(0);
    expect(cyber.reasons.join(" ")).toMatch(/no answers/i);
    expect(Number.isFinite(result.overallIndex)).toBe(true);
  });

  it("applies the weakest-link cap when a critical dimension scores below 2", () => {
    const answers = answerAll(5);
    for (const q of discovery.filter((x) => x.dimensionId === "data")) answers[q.id] = 1;
    const result = scoreAssessment({ stage: "discovery", questions: discovery, responses: { r: answers } });
    expect(result.overallIndex!).toBeGreaterThanOrEqual(60);
    expect(result.band).toBe("Emerging");
    expect(result.capped).toBe(true);
    expect(result.reasons.join(" ")).toMatch(/Data/);
  });

  it("flags stakeholder disagreement at spread >= 1", () => {
    const a = answerAll(1);
    const b = answerAll(5);
    const result = scoreAssessment({ stage: "discovery", questions: discovery, responses: { a, b } });
    expect(result.dimensions.every((d) => d.disagreements.length > 0)).toBe(true);
  });

  it("computes gaps against To-Be targets and ranks priority by gap x weight x risk", () => {
    const result = scoreAssessment({
      stage: "discovery",
      questions: discovery,
      responses: { r: answerAll(2) },
      targets: { data: 5, literacy: 3 },
    });
    const data = result.dimensions.find((d) => d.dimensionId === "data")!;
    const lit = result.dimensions.find((d) => d.dimensionId === "literacy")!;
    expect(data.gap).toBe(3);
    expect(lit.gap).toBe(1);
    expect(data.priority).toBeGreaterThan(lit.priority);
  });

  it("uses question weights inside a dimension", () => {
    // strat-1 has weight 1.5; strat-2 and strat-3 weight 1.
    const answers: Answers = { "strat-1": 5, "strat-2": 1, "strat-3": 1 };
    const result = scoreAssessment({ stage: "discovery", questions: discovery, responses: { r: answers } });
    const strat = result.dimensions.find((d) => d.dimensionId === "strategy")!;
    // Scores are reported to 2 decimals.
    expect(strat.score).toBeCloseTo((5 * 1.5 + 1 + 1) / 3.5, 2);
  });
});
