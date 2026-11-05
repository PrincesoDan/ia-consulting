/** The three DSAMM service stages, each supported by its own tool. */
export type Stage = "self-check" | "discovery" | "deep-dive";

/** Maturity levels: 1 Initial · 2 Developing · 3 Defined · 4 Managed · 5 Optimised. */
export type Level = 1 | 2 | 3 | 4 | 5;

/** `null` = "Don't know": excluded from the score but lowers coverage/confidence. */
export type Answer = Level | null;

export type DimensionFamily = "foundation" | "architecture";

export interface Dimension {
  id: string;
  name: string;
  family: DimensionFamily;
  description: string;
  /** Relative importance in the overall index (expert default, calibrate after trials). */
  weight: number;
  /** Weakness here historically sinks AI projects regardless of other strengths. */
  critical: boolean;
}

export interface QuestionOption {
  level: Level;
  label: string;
}

export interface Question {
  id: string;
  dimensionId: string;
  stages: Stage[];
  text: string;
  /** Why the question matters — shown to the interviewer. */
  help?: string;
  weight: number;
  options: QuestionOption[];
  /** Absent = core question for every client. Present = only for these industries. */
  industries?: string[];
}

/** questionId -> answer */
export type Answers = Record<string, Answer>;

/** respondentId -> answers (deep-dive interviews several stakeholders). */
export type RespondentAnswers = Record<string, Answers>;

/** dimensionId -> desired To-Be level */
export type Targets = Record<string, Level>;

export type RiskLevel = "low" | "medium" | "high" | "critical";

export type ReadinessBand =
  | "Insufficient data"
  | "Not ready"
  | "Emerging"
  | "Ready with caveats"
  | "Ready";

export interface QuestionAggregate {
  /** Mean level across respondents who answered, or null if none did. */
  score: number | null;
  answeredBy: number;
  dontKnow: number;
  /** Population standard deviation across respondents (0 when fewer than 2). */
  spread: number;
}

export interface DimensionResult {
  dimensionId: string;
  name: string;
  score: number | null;
  /** 0–100, comparable between organisations. */
  index: number | null;
  coverage: number;
  risk: RiskLevel;
  target: Level | null;
  gap: number | null;
  priority: number;
  disagreements: string[];
  reasons: string[];
}

export interface AssessmentResult {
  stage: Stage;
  dimensions: DimensionResult[];
  overallIndex: number | null;
  band: ReadinessBand;
  /** True when the weakest-link rule lowered the band. */
  capped: boolean;
  coverage: number;
  reasons: string[];
}

export interface Recommendation {
  dimensionId: string;
  action: string;
  priority: number;
  risk: RiskLevel;
}

export interface MiniProject {
  title: string;
  dimensionIds: string[];
  goal: string;
  effort: "S" | "M" | "L";
  weeks: number;
  successMeasure: string;
}

export interface Swot {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}
