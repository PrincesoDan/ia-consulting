"use client";

import { useMemo, useState } from "react";
import { Button, Field, inputClass } from "@/components/ui";
import { downloadFile } from "@/lib/client/persistent-store";
import { ALL_DIMENSIONS } from "@/lib/dsamm/dimensions";
import { getAllQuestions, INDUSTRIES, STAGES, toCsv } from "@/lib/dsamm/library";
import type { Stage } from "@/lib/dsamm/types";

const dimName = (id: string): string => ALL_DIMENSIONS.find((d) => d.id === id)?.name ?? id;

export function LibraryBrowser() {
  const [stage, setStage] = useState<Stage | "all">("all");
  const [industry, setIndustry] = useState<string>("all");
  const [search, setSearch] = useState("");

  const questions = useMemo(
    () =>
      getAllQuestions().filter(
        (q) =>
          (stage === "all" || q.stages.includes(stage)) &&
          (industry === "all" || !q.industries || q.industries.includes(industry)) &&
          (search === "" || `${q.text} ${dimName(q.dimensionId)}`.toLowerCase().includes(search.toLowerCase())),
      ),
    [stage, industry, search],
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Question library</h1>
          <p className="text-sm text-muted">
            {getAllQuestions().length} multiple-choice questions across {ALL_DIMENSIONS.length} dimensions. Each option maps to a
            maturity level (1 Initial → 5 Optimised).
          </p>
        </div>
        <Button variant="secondary" onClick={() => downloadFile("dsamm-question-library.csv", toCsv(questions), "text/csv")}>
          Download CSV ({questions.length})
        </Button>
      </header>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="Stage">
          <select className={inputClass} value={stage} onChange={(e) => setStage(e.target.value as Stage | "all")}>
            <option value="all">All stages</option>
            {STAGES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Industry">
          <select className={inputClass} value={industry} onChange={(e) => setIndustry(e.target.value)}>
            <option value="all">All</option>
            {INDUSTRIES.map((i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Search">
          <input className={inputClass} value={search} onChange={(e) => setSearch(e.target.value)} />
        </Field>
      </div>
      <div className="space-y-3">
        {questions.map((q) => (
          <details key={q.id} className="rounded-xl border border-border bg-surface p-4">
            <summary className="cursor-pointer">
              <span className="font-mono text-xs text-muted">{q.id}</span> <span className="font-medium">{q.text}</span>
              <span className="ml-2 text-xs text-muted">
                {dimName(q.dimensionId)} · {q.stages.join(", ")}
                {q.industries ? ` · ${q.industries.join(", ")}` : ""}
                {q.weight !== 1 ? ` · weight ${q.weight}` : ""}
              </span>
            </summary>
            {q.help && <p className="mt-2 text-xs text-muted">{q.help}</p>}
            <ol className="mt-2 space-y-1 text-sm">
              {q.options.map((o) => (
                <li key={o.level}>
                  <span className="mr-2 font-mono text-xs text-muted">L{o.level}</span>
                  {o.label}
                </li>
              ))}
            </ol>
          </details>
        ))}
      </div>
    </div>
  );
}
