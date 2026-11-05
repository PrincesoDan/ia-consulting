"use client";

import { getDimensions, getQuestions, INDUSTRIES } from "@/lib/dsamm/library";
import type { Stage } from "@/lib/dsamm/types";
import { Field, inputClass } from "./ui";

interface TailoringProps {
  stage: Stage;
  industry: string;
  excludedIds: string[];
  onIndustry: (industry: string) => void;
  onToggle: (questionId: string, included: boolean) => void;
}

/** Tailors the question library to a prospective client: industry add-ons plus manual exclusions. */
export function Tailoring({ stage, industry, excludedIds, onIndustry, onToggle }: TailoringProps) {
  const excluded = new Set(excludedIds);
  const questions = getQuestions(stage).filter((q) => !q.industries || q.industries.includes(industry));
  return (
    <details className="rounded-xl border border-border bg-surface p-4">
      <summary className="cursor-pointer text-sm font-semibold">
        Tailor questions for this client ({questions.length - questions.filter((q) => excluded.has(q.id)).length} selected)
      </summary>
      <div className="mt-4 space-y-4">
        <Field label="Industry" hint="Adds industry-specific questions from the library.">
          <select value={industry} onChange={(e) => onIndustry(e.target.value)} className={inputClass}>
            {INDUSTRIES.map((i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </select>
        </Field>
        {getDimensions(stage).map((d) => (
          <div key={d.id}>
            <div className="text-xs font-semibold uppercase text-muted">{d.name}</div>
            {questions
              .filter((q) => q.dimensionId === d.id)
              .map((q) => (
                <label key={q.id} className="flex items-start gap-2 py-0.5 text-sm">
                  <input type="checkbox" className="mt-1" checked={!excluded.has(q.id)} onChange={(e) => onToggle(q.id, e.target.checked)} />
                  <span>
                    {q.text}
                    {q.industries && <span className="ml-1 text-xs text-brand">({q.industries.join(", ")})</span>}
                  </span>
                </label>
              ))}
          </div>
        ))}
      </div>
    </details>
  );
}
