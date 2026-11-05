"use client";

import { LEVEL_NAMES } from "@/lib/dsamm/dimensions";
import type { AssessmentResult, Level, Targets } from "@/lib/dsamm/types";
import { inputClass } from "./ui";

/** To-Be: the maturity level the client needs per dimension for its AI ambition. */
export function TargetsEditor({
  result,
  targets,
  onChange,
}: {
  result: AssessmentResult;
  targets: Targets;
  onChange: (dimensionId: string, level: Level | null) => void;
}) {
  return (
    <table className="w-full text-left text-sm">
      <thead className="text-xs uppercase text-muted">
        <tr>
          <th className="py-1">Dimension</th>
          <th>As-Is</th>
          <th>To-Be target</th>
        </tr>
      </thead>
      <tbody>
        {result.dimensions.map((d) => (
          <tr key={d.dimensionId} className="border-t border-border">
            <td className="py-2">{d.name}</td>
            <td className="tabular-nums">{d.score ?? "n/a"}</td>
            <td>
              <select
                className={inputClass}
                value={targets[d.dimensionId] ?? ""}
                onChange={(e) => onChange(d.dimensionId, e.target.value ? (Number(e.target.value) as Level) : null)}
              >
                <option value="">Not set (assume 4 – Managed)</option>
                {[1, 2, 3, 4, 5].map((level) => (
                  <option key={level} value={level}>
                    {level} – {LEVEL_NAMES[level]}
                  </option>
                ))}
              </select>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
