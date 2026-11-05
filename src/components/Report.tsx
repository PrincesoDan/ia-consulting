import { ALL_DIMENSIONS } from "@/lib/dsamm/dimensions";
import { buildMiniProjects, recommendActions } from "@/lib/dsamm/recommendations";
import { buildSwot } from "@/lib/dsamm/swot";
import type { AssessmentResult } from "@/lib/dsamm/types";
import type { Narrative } from "@/lib/server/narrative";
import { ScoreBars } from "./ScoreBars";
import { Card, OverallBadge, RiskChip } from "./ui";

interface ReportProps {
  title: string;
  clientName: string;
  preparedBy: string;
  result: AssessmentResult;
  narrative: Narrative | null;
  opportunities?: string[];
  successMeasures?: { label: string; value: string }[];
  showSwot?: boolean;
  showMiniProjects?: boolean;
}

const dimName = (id: string): string => ALL_DIMENSIONS.find((d) => d.id === id)?.name ?? id;

function List({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1 pl-5 text-sm">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

/** Printable report: deterministic numbers + (optional) LLM narrative + SWOT + mini-projects. */
export function Report({
  title,
  clientName,
  preparedBy,
  result,
  narrative,
  opportunities = [],
  successMeasures = [],
  showSwot = true,
  showMiniProjects = true,
}: ReportProps) {
  const swot = buildSwot(result, opportunities);
  const projects = buildMiniProjects(result);
  const actions = narrative?.suggestedActions.length ? narrative.suggestedActions : recommendActions(result).map((r) => r.action);

  return (
    <article className="space-y-6">
      <header>
        <p className="text-xs uppercase tracking-wide text-muted">{title}</p>
        <h1 className="text-2xl font-bold">{clientName || "Client"}</h1>
        <p className="text-sm text-muted">
          Prepared by {preparedBy || "—"} · {new Date().toLocaleDateString("en-NZ")} · Coverage {Math.round(result.coverage * 100)}%
        </p>
      </header>

      <OverallBadge index={result.overallIndex} band={result.band} capped={result.capped} />

      {narrative && (
        <Card title="Executive summary">
          <p className="text-sm leading-relaxed">{narrative.executiveSummary}</p>
          {narrative.generatedBy === "template" && (
            <p className="no-print mt-2 text-xs text-muted">Template narrative (AI narrative not configured or unavailable).</p>
          )}
          {narrative.warnings.map((w) => (
            <p key={w} className="no-print mt-1 text-xs text-risk-high">
              {w}
            </p>
          ))}
        </Card>
      )}

      <Card title="Key findings">
        <List items={narrative?.keyFindings.length ? narrative.keyFindings : result.reasons} />
      </Card>

      {successMeasures.some((m) => m.value) && (
        <Card title="Agreed success measures">
          <dl className="grid gap-2 text-sm sm:grid-cols-3">
            {successMeasures.map((m) => (
              <div key={m.label}>
                <dt className="font-medium">{m.label}</dt>
                <dd className="whitespace-pre-wrap text-muted">{m.value || "—"}</dd>
              </div>
            ))}
          </dl>
        </Card>
      )}

      <Card title="Readiness by dimension">
        <ScoreBars result={result} showDetails />
      </Card>

      {narrative && narrative.dimensionNarratives.length > 0 && (
        <Card title="Dimension commentary">
          <div className="space-y-2 text-sm">
            {narrative.dimensionNarratives.map((d) => (
              <p key={d.dimensionId}>
                <strong>{dimName(d.dimensionId)}.</strong> {d.text.replace(new RegExp(`^${dimName(d.dimensionId)}[:.]?\\s*`), "")}
              </p>
            ))}
          </div>
        </Card>
      )}

      <Card title="Risk register">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase text-muted">
            <tr>
              <th className="py-1">Dimension</th>
              <th>Score</th>
              <th>Risk</th>
              <th>Gap to To-Be</th>
              <th>Priority</th>
            </tr>
          </thead>
          <tbody>
            {[...result.dimensions]
              .sort((a, b) => b.priority - a.priority)
              .map((d) => (
                <tr key={d.dimensionId} className="border-t border-border">
                  <td className="py-1">{d.name}</td>
                  <td className="tabular-nums">{d.score ?? "n/a"}</td>
                  <td>
                    <RiskChip risk={d.risk} />
                  </td>
                  <td className="tabular-nums">{d.gap ?? "—"}</td>
                  <td className="tabular-nums">{d.priority}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </Card>

      <Card title="Suggested actions">
        <List items={actions} />
      </Card>

      {showSwot && (
        <Card title="SWOT analysis">
          <div className="grid gap-4 sm:grid-cols-2">
            {(
              [
                ["Strengths", swot.strengths],
                ["Weaknesses", swot.weaknesses],
                ["Opportunities", swot.opportunities],
                ["Threats", swot.threats],
              ] as const
            ).map(([label, items]) => (
              <div key={label} className="rounded-lg border border-border p-3">
                <h3 className="mb-2 font-semibold">{label}</h3>
                <List items={[...items]} />
              </div>
            ))}
          </div>
        </Card>
      )}

      {showMiniProjects && projects.length > 0 && (
        <Card title="Mini-projects to get ready">
          <div className="grid gap-3 sm:grid-cols-2">
            {projects.map((p, i) => (
              <div key={p.title} className="rounded-lg border border-border p-3 text-sm">
                <div className="font-semibold">
                  {i + 1}. {p.title}
                </div>
                <div className="text-xs text-muted">
                  {p.dimensionIds.map(dimName).join(", ")} · effort {p.effort} · ~{p.weeks} weeks
                </div>
                <p className="mt-1">{p.goal}</p>
                <p className="mt-1 text-xs">
                  <strong>Success measure:</strong> {p.successMeasure}
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}

      <p className="text-xs text-muted">
        Scores are computed by the DSAMM scoring model (deterministic and explainable). Narrative text may be AI-assisted and
        should be reviewed by the consultant before sharing.
      </p>
    </article>
  );
}
