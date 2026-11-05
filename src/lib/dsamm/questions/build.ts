import type { Level, Question, Stage } from "../types";

interface QuestionSpec {
  id: string;
  dimensionId: string;
  stages: Stage[];
  text: string;
  /** Exactly five labels, ordered from level 1 (Initial) to level 5 (Optimised). */
  levels: [string, string, string, string, string];
  help?: string;
  weight?: number;
  industries?: string[];
}

/** Keeps question data terse: labels are positional so levels can never be mis-numbered. */
export function q(spec: QuestionSpec): Question {
  return {
    id: spec.id,
    dimensionId: spec.dimensionId,
    stages: spec.stages,
    text: spec.text,
    help: spec.help,
    weight: spec.weight ?? 1,
    industries: spec.industries,
    options: spec.levels.map((label: string, i: number) => ({ level: (i + 1) as Level, label })),
  };
}
