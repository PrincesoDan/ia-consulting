import { describe, expect, it } from "vitest";
import { getAllQuestions, getDimensions, getQuestions, tailorQuestions, toCsv, STAGES } from "../library";
import type { Question } from "../types";

describe("question library", () => {
  it.each(STAGES)("every %s question references a dimension of that stage", (stage) => {
    const dimIds = new Set(getDimensions(stage).map((d) => d.id));
    for (const q of getQuestions(stage)) {
      expect(dimIds.has(q.dimensionId), `${q.id} -> ${q.dimensionId}`).toBe(true);
    }
  });

  it.each(STAGES)("every %s dimension has at least one question", (stage) => {
    const questions = getQuestions(stage);
    for (const d of getDimensions(stage)) {
      expect(questions.some((q) => q.dimensionId === d.id), d.id).toBe(true);
    }
  });

  it("every question has exactly levels 1..5, once each", () => {
    for (const stage of STAGES) {
      for (const q of getQuestions(stage)) {
        expect(q.options.map((o) => o.level).sort()).toEqual([1, 2, 3, 4, 5]);
      }
    }
  });

  it("question ids are globally unique", () => {
    const ids = getAllQuestions().map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("self-check stays short (<= 14 questions) and covers six foundations", () => {
    expect(getQuestions("self-check").length).toBeLessThanOrEqual(14);
    expect(getDimensions("self-check")).toHaveLength(6);
  });

  it("deep-dive covers the 14 architecture dimensions", () => {
    expect(getDimensions("deep-dive")).toHaveLength(14);
  });

  it("exposes the six readiness foundations for discovery", () => {
    expect(getDimensions("discovery").map((d) => d.id)).toEqual([
      "literacy",
      "data",
      "cyber",
      "compliance",
      "change",
      "strategy",
    ]);
  });
});

describe("tailorQuestions", () => {
  const base = getQuestions("discovery");

  it("keeps core questions and drops other industries' questions without an industry", () => {
    const tailored = tailorQuestions(base, {});
    expect(tailored.every((q) => !q.industries)).toBe(true);
    expect(tailored.length).toBeGreaterThan(0);
  });

  it("adds questions for the selected industry", () => {
    const industryQ = base.find((q) => q.industries && q.industries.length > 0);
    expect(industryQ).toBeDefined();
    const industry = industryQ!.industries![0];
    const tailored = tailorQuestions(base, { industry });
    expect(tailored.some((q) => q.id === industryQ!.id)).toBe(true);
  });

  it("drops manually excluded questions", () => {
    const first = base[0];
    const tailored = tailorQuestions(base, { excludedIds: [first.id] });
    expect(tailored.some((q) => q.id === first.id)).toBe(false);
  });
});

describe("toCsv", () => {
  it("writes a header and escapes quotes and commas", () => {
    const q: Question = {
      id: "x1",
      dimensionId: "data",
      stages: ["discovery"],
      text: 'Is "data" owned, clearly?',
      weight: 1,
      options: [1, 2, 3, 4, 5].map((level) => ({ level: level as 1 | 2 | 3 | 4 | 5, label: `L${level}` })),
    };
    const csv = toCsv([q]);
    const [header, row] = csv.split("\n");
    expect(header.startsWith("id,stages,dimension,question")).toBe(true);
    expect(row).toContain('"Is ""data"" owned, clearly?"');
  });
});
