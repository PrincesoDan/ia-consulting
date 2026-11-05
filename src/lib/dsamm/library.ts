import { ARCHITECTURE, FOUNDATIONS } from "./dimensions";
import { DEEP_DIVE_QUESTIONS } from "./questions/deep-dive";
import { FOUNDATION_QUESTIONS } from "./questions/foundations";
import type { Dimension, Question, Stage } from "./types";

export const STAGES: Stage[] = ["self-check", "discovery", "deep-dive"];

export const INDUSTRIES = [
  "general",
  "procurement",
  "retail",
  "manufacturing",
  "healthcare",
  "finance",
  "public-sector",
  "education",
  "logistics",
] as const;

const ALL_QUESTIONS: Question[] = [...FOUNDATION_QUESTIONS, ...DEEP_DIVE_QUESTIONS];

export function getDimensions(stage: Stage): Dimension[] {
  return stage === "deep-dive" ? ARCHITECTURE : FOUNDATIONS;
}

export function getQuestions(stage: Stage): Question[] {
  return ALL_QUESTIONS.filter((question) => question.stages.includes(stage));
}

export function getAllQuestions(): Question[] {
  return ALL_QUESTIONS;
}

export interface TailoringOptions {
  industry?: string;
  excludedIds?: string[];
}

/** Core questions always apply; industry questions only for that industry; manual exclusions win. */
export function tailorQuestions(questions: Question[], options: TailoringOptions): Question[] {
  const excluded = new Set(options.excludedIds ?? []);
  return questions.filter((question) => {
    if (excluded.has(question.id)) return false;
    if (!question.industries) return true;
    return options.industry !== undefined && question.industries.includes(options.industry);
  });
}

function csvCell(value: string): string {
  return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

export function toCsv(questions: Question[]): string {
  const header = [
    "id",
    "stages",
    "dimension",
    "question",
    "industries",
    "weight",
    "level_1",
    "level_2",
    "level_3",
    "level_4",
    "level_5",
  ];
  const rows = questions.map((question) => [
    question.id,
    question.stages.join("|"),
    question.dimensionId,
    question.text,
    (question.industries ?? []).join("|"),
    String(question.weight),
    ...question.options.map((option) => option.label),
  ]);
  return [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\n");
}
