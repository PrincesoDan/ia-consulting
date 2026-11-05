"use client";

import { useMemo, useState } from "react";
import { FileActions } from "@/components/FileActions";
import { QuestionList } from "@/components/QuestionList";
import { Report } from "@/components/Report";
import { ScoreBars } from "@/components/ScoreBars";
import { Tailoring } from "@/components/Tailoring";
import { TargetsEditor } from "@/components/TargetsEditor";
import { Button, Card, Field, OverallBadge, Tabs, inputClass } from "@/components/ui";
import { requestNarrative } from "@/lib/client/narrative-client";
import { createPersistentStore, usePersistentStore } from "@/lib/client/persistent-store";
import { assess, questionsFor } from "@/lib/dsamm/assess";
import type { AssessmentInput } from "@/lib/dsamm/schemas";
import type { Answer, Level, RespondentAnswers, Targets } from "@/lib/dsamm/types";
import type { Narrative } from "@/lib/server/narrative";

type Tab = "setup" | "interviews" | "results" | "report";

interface Stakeholder {
  id: string;
  name: string;
  role: string;
}

interface DeepDiveState {
  kind: "dsamm-deep-dive";
  version: 1;
  client: { name: string; industry: string; analyst: string; dataScientist: string; salesManager: string };
  stakeholders: Stakeholder[];
  activeStakeholder: string | null;
  responses: RespondentAnswers;
  targets: Targets;
  excludedIds: string[];
  notes: string;
  narrative: Narrative | null;
}

const INITIAL: DeepDiveState = {
  kind: "dsamm-deep-dive",
  version: 1,
  client: { name: "", industry: "general", analyst: "", dataScientist: "", salesManager: "" },
  stakeholders: [],
  activeStakeholder: null,
  responses: {},
  targets: {},
  excludedIds: [],
  notes: "",
  narrative: null,
};

const store = createPersistentStore<DeepDiveState>("dsamm.deep-dive.v1", INITIAL);

const TABS: { id: Tab; label: string }[] = [
  { id: "setup", label: "Setup & stakeholders" },
  { id: "interviews", label: "Interviews" },
  { id: "results", label: "Scores & To-Be" },
  { id: "report", label: "Report" },
];

function isDeepDiveState(raw: unknown): raw is DeepDiveState {
  return typeof raw === "object" && raw !== null && (raw as { kind?: unknown }).kind === "dsamm-deep-dive";
}

function StakeholderEditor({ state, setState }: { state: DeepDiveState; setState: (fn: (s: DeepDiveState) => DeepDiveState) => void }) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("");

  function add(): void {
    if (!name.trim()) return;
    const stakeholder: Stakeholder = { id: crypto.randomUUID(), name: name.trim(), role: role.trim() };
    setState((s) => ({
      ...s,
      stakeholders: [...s.stakeholders, stakeholder],
      activeStakeholder: s.activeStakeholder ?? stakeholder.id,
    }));
    setName("");
    setRole("");
  }

  function remove(id: string): void {
    if (!window.confirm("Remove this stakeholder and their answers?")) return;
    setState((s) => {
      const responses = { ...s.responses };
      delete responses[id];
      const stakeholders = s.stakeholders.filter((x) => x.id !== id);
      return { ...s, stakeholders, responses, activeStakeholder: stakeholders[0]?.id ?? null };
    });
  }

  return (
    <Card title="Stakeholders to interview">
      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <Field label="Name">
          <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Role">
          <input className={inputClass} value={role} placeholder="e.g. CIO, Head of Finance" onChange={(e) => setRole(e.target.value)} />
        </Field>
        <Button onClick={add} disabled={!name.trim()}>
          Add
        </Button>
      </div>
      {state.stakeholders.length === 0 ? (
        <p className="text-sm text-muted">Add the people you will interview — typically business owners, IT, data, security and finance.</p>
      ) : (
        <ul className="divide-y divide-border text-sm">
          {state.stakeholders.map((s) => (
            <li key={s.id} className="flex items-center justify-between py-2">
              <span>
                <strong>{s.name}</strong> <span className="text-muted">{s.role}</span>
              </span>
              <button type="button" className="text-xs text-risk-critical" onClick={() => remove(s.id)}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export function DeepDive() {
  const [state, setState] = usePersistentStore(store);
  const [tab, setTab] = useState<Tab>("setup");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tailoring = useMemo(() => ({ industry: state.client.industry, excludedIds: state.excludedIds }), [state.client.industry, state.excludedIds]);
  const questions = useMemo(() => questionsFor({ stage: "deep-dive", tailoring }), [tailoring]);
  const input: AssessmentInput = useMemo(
    () => ({ stage: "deep-dive", responses: state.responses, targets: state.targets, tailoring }),
    [state.responses, state.targets, tailoring],
  );
  const result = useMemo(() => assess(input), [input]);
  const active = state.stakeholders.find((s) => s.id === state.activeStakeholder) ?? null;

  const setClient = (field: keyof DeepDiveState["client"], value: string): void =>
    setState((s) => ({ ...s, client: { ...s.client, [field]: value } }));

  function answer(questionId: string, value: Answer): void {
    if (!active) return;
    setState((s) => ({
      ...s,
      responses: { ...s.responses, [active.id]: { ...(s.responses[active.id] ?? {}), [questionId]: value } },
    }));
  }

  async function generate(): Promise<void> {
    setBusy(true);
    setError(null);
    try {
      const narrative = await requestNarrative(
        input,
        { industry: state.client.industry, notes: state.notes },
        {
          orgNames: [state.client.name],
          personNames: [
            ...state.stakeholders.map((s) => s.name),
            state.client.analyst,
            state.client.dataScientist,
            state.client.salesManager,
          ],
        },
      );
      setState((s) => ({ ...s, narrative }));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Narrative failed.");
    } finally {
      setBusy(false);
    }
  }

  const preparedBy = [state.client.analyst, state.client.dataScientist, state.client.salesManager].filter(Boolean).join(", ");

  return (
    <div>
      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Deep-dive assessment</h1>
          <p className="text-sm text-muted">Stage 3 · Business Analyst + Data Scientist · stakeholder interviews</p>
        </div>
        <FileActions
          filename={`dsamm-deep-dive-${state.client.name || "client"}.json`}
          data={state}
          onLoad={(raw: unknown) => {
            if (!isDeepDiveState(raw)) return "Not a DSAMM deep-dive file.";
            setState({ ...INITIAL, ...raw });
            return null;
          }}
          onReset={() => store.reset()}
        />
      </div>
      <Tabs tabs={TABS} active={tab} onChange={setTab} />

      {tab === "setup" && (
        <div className="space-y-6">
          <Card title="Engagement">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Organisation name">
                <input className={inputClass} value={state.client.name} onChange={(e) => setClient("name", e.target.value)} />
              </Field>
              <Field label="Business Analyst">
                <input className={inputClass} value={state.client.analyst} onChange={(e) => setClient("analyst", e.target.value)} />
              </Field>
              <Field label="Data Scientist">
                <input className={inputClass} value={state.client.dataScientist} onChange={(e) => setClient("dataScientist", e.target.value)} />
              </Field>
              <Field label="Sales Manager">
                <input className={inputClass} value={state.client.salesManager} onChange={(e) => setClient("salesManager", e.target.value)} />
              </Field>
            </div>
          </Card>
          <StakeholderEditor state={state} setState={setState} />
          <Tailoring
            stage="deep-dive"
            industry={state.client.industry}
            excludedIds={state.excludedIds}
            onIndustry={(industry: string) => setClient("industry", industry)}
            onToggle={(id: string, included: boolean) =>
              setState((s) => ({ ...s, excludedIds: included ? s.excludedIds.filter((x) => x !== id) : [...s.excludedIds, id] }))
            }
          />
        </div>
      )}

      {tab === "interviews" && (
        <div className="space-y-6">
          {state.stakeholders.length === 0 ? (
            <Card>
              <p className="text-sm">Add at least one stakeholder in “Setup & stakeholders” first.</p>
            </Card>
          ) : (
            <>
              <div className="no-print sticky top-0 z-10 flex flex-wrap items-center gap-2 border-b border-border bg-background py-3">
                <span className="text-sm font-medium">Interviewing:</span>
                {state.stakeholders.map((s) => {
                  const count = Object.keys(state.responses[s.id] ?? {}).length;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setState((x) => ({ ...x, activeStakeholder: s.id }))}
                      className={`rounded-full border px-3 py-1 text-sm ${s.id === active?.id ? "border-brand bg-brand text-brand-contrast" : "border-border"}`}
                    >
                      {s.name} · {count}/{questions.length}
                    </button>
                  );
                })}
              </div>
              {active && (
                <QuestionList stage="deep-dive" questions={questions} answers={state.responses[active.id] ?? {}} onAnswer={answer} />
              )}
            </>
          )}
        </div>
      )}

      {tab === "results" && (
        <div className="space-y-6">
          <OverallBadge index={result.overallIndex} band={result.band} capped={result.capped} />
          <Card title="Scores, risks and evidence">
            <ScoreBars result={result} showDetails />
          </Card>
          <Card title="To-Be targets">
            <TargetsEditor
              result={result}
              targets={state.targets}
              onChange={(id: string, level: Level | null) =>
                setState((s) => {
                  const targets = { ...s.targets };
                  if (level === null) delete targets[id];
                  else targets[id] = level;
                  return { ...s, targets };
                })
              }
            />
          </Card>
          <Card title="Analyst notes">
            <Field label="Context for the report" hint="Tokenised (names, emails, phones) before any AI processing.">
              <textarea className={inputClass} rows={5} value={state.notes} onChange={(e) => setState((s) => ({ ...s, notes: e.target.value }))} />
            </Field>
          </Card>
        </div>
      )}

      {tab === "report" && (
        <div className="space-y-4">
          <div className="no-print flex flex-wrap items-center gap-3">
            <Button onClick={() => void generate()} disabled={busy || result.overallIndex === null}>
              {busy ? "Drafting narrative…" : state.narrative ? "Regenerate draft narrative" : "Draft score narrative"}
            </Button>
            {error && <span className="text-sm text-risk-critical">{error}</span>}
          </div>
          <Report
            title="DSAMM deep-dive — AI readiness report (draft)"
            clientName={state.client.name}
            preparedBy={preparedBy}
            result={result}
            narrative={state.narrative}
          />
          <p className="text-xs text-muted">
            Interviewed: {state.stakeholders.map((s) => `${s.name}${s.role ? ` (${s.role})` : ""}`).join("; ") || "—"}
          </p>
        </div>
      )}
    </div>
  );
}
