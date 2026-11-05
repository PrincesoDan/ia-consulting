import type { AssessmentResult } from "@/lib/dsamm/types";
import { RiskChip, riskBarClass } from "./ui";

/** Horizontal bars per dimension (0–100) with an optional To-Be target marker. */
export function ScoreBars({ result, showDetails = false }: { result: AssessmentResult; showDetails?: boolean }) {
  return (
    <div className="space-y-4">
      {result.dimensions.map((d) => (
        <div key={d.dimensionId}>
          <div className="mb-1 flex items-center justify-between gap-2 text-sm">
            <span className="font-medium">{d.name}</span>
            <span className="flex items-center gap-2 tabular-nums">
              <span>{d.score === null ? "n/a" : `${d.score}/5`}</span>
              <RiskChip risk={d.risk} />
            </span>
          </div>
          <div className="relative h-3 rounded-full bg-border" role="img" aria-label={`${d.name}: index ${d.index ?? "not scored"} of 100`}>
            {d.index !== null && (
              <div className={`h-3 rounded-full ${riskBarClass(d.risk)}`} style={{ width: `${Math.max(d.index, 2)}%` }} />
            )}
            {d.target !== null && (
              <div
                className="absolute -top-1 h-5 w-0.5 bg-foreground"
                style={{ left: `${((d.target - 1) / 4) * 100}%` }}
                title={`To-Be target: level ${d.target}`}
              />
            )}
          </div>
          {showDetails && (
            <ul className="mt-1 list-disc pl-5 text-xs text-muted">
              {d.reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
              {d.disagreements.map((text) => (
                <li key={text}>Disputed: “{text}”</li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}
