import { getQuestions, tailorQuestions } from "./library";
import type { AssessmentInput } from "./schemas";
import { scoreAssessment } from "./scoring";
import type { AssessmentResult, Question } from "./types";

export function questionsFor(input: Pick<AssessmentInput, "stage" | "tailoring">): Question[] {
  return tailorQuestions(getQuestions(input.stage), input.tailoring ?? {});
}

/** Single entry point used by both browser and server, so a report always matches the screen. */
export function assess(input: AssessmentInput): AssessmentResult {
  return scoreAssessment({
    stage: input.stage,
    questions: questionsFor(input),
    responses: input.responses,
    targets: input.targets,
  });
}
