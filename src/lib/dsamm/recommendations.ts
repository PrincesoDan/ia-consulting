import { CATALOGUE } from "./catalogue";
import type { AssessmentResult, DimensionResult, MiniProject, Recommendation } from "./types";

const MAX_MINI_PROJECTS = 5;

function needsAction(dimension: DimensionResult): boolean {
  return dimension.priority > 0;
}

function byPriority(a: DimensionResult, b: DimensionResult): number {
  return b.priority - a.priority;
}

function actionFor(dimension: DimensionResult): string {
  const entry = CATALOGUE[dimension.dimensionId];
  if (dimension.score === null || dimension.score < 2.5) return entry.foundation;
  if (dimension.score < 3.5) return entry.improve;
  return entry.optimise;
}

/** One catalogue action per dimension that still has a gap, most urgent first. */
export function recommendActions(result: AssessmentResult, limit: number = 5): Recommendation[] {
  return result.dimensions
    .filter((dimension) => needsAction(dimension) && CATALOGUE[dimension.dimensionId])
    .sort(byPriority)
    .slice(0, limit)
    .map((dimension) => ({
      dimensionId: dimension.dimensionId,
      action: actionFor(dimension),
      priority: dimension.priority,
      risk: dimension.risk,
    }));
}

/** Mini-projects to get the organisation ready, only for medium-or-worse risks. */
export function buildMiniProjects(result: AssessmentResult): MiniProject[] {
  return result.dimensions
    .filter((dimension) => needsAction(dimension) && dimension.risk !== "low" && CATALOGUE[dimension.dimensionId])
    .sort(byPriority)
    .slice(0, MAX_MINI_PROJECTS)
    .map((dimension) => ({ ...CATALOGUE[dimension.dimensionId].project, dimensionIds: [dimension.dimensionId] }));
}
