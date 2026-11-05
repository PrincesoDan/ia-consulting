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
import { INDUSTRIES } from "@/lib/dsamm/library";
import type { AssessmentInput } from "@/lib/dsamm/schemas";
import type { Answer, Answers, Level, Targets } from "@/lib/dsamm/types";
import type { Narrative } from "@/lib/server/narrative";
import type { Research } from "@/lib/server/research";

type Tab = "client" | "questions" | "tobe" | "report";

interface DiscoveryState {
  kind: "dsamm-discovery";
  version: 1;
  client: { name: string; url: string; industry: string; cxoName: string; consultant: string };
  research: Research | null;
  answers: Answers;
  targets: Targets;
  success: { roi: string; kpis: string; budget: string };
  notes: string;
  excludedIds: string[];
  narrative: Narrative | null;
}

const INITIAL: DiscoveryState = {
  kind: "dsamm-discovery",
  version: 1,
  client: { name: "", url: "", industry: "general", cxoName: "", consultant: "" },
  research: null,
  answers: {},
  targets: {},
  success: { roi: "", kpis: "", budget: "" },
  notes: "",
  excludedIds: [],
  narrative: null,
};

const store = createPersistentStore<DiscoveryState>("dsamm.discovery.v1", INITIAL);

const TABS: { id: Tab; label: string }[] = [
  { id: "client", label: "Client & research" },
  { id: "questions", label: "As-Is questions" },
  { id: "tobe", label: "To-Be & success" },
  { id: "report", label: "Report" },
];

function ResearchPanel({ state, setState }: { state: DiscoveryState; setState: (fn: (s: DiscoveryState) => DiscoveryState) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(): Promise<void> {
    setBusy(true);
    setError(null);
    const response = await fetch("/api/research", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ url: state.client.url }),
    }).catch(() => null);
    setBusy(false);
    const data = (await response?.json().catch(() => null)) as (Research & { error?: string }) | null;
    if (!response?.ok || !data || data.error) return setError(data?.error ?? "Research failed.");
    setState((s) => ({
      ...s,
      research: data,
      client: {
        ...s.client,
        name: s.client.name || data.profile.name,
        // The LLM may return free-text industries; only adopt one the question library knows.
        industry:
          s.client.industry === "general" && (INDUSTRIES as readonly string[]).includes(data.profile.industry)
            ? data.profile.industry
            : s.client.industry,
      },
    }));
  }

  const r = state.research;
  return (
    <Card
      title="AI-assisted web research"
      actions={
        <Button onClick={() => void run()} disabled={busy || state.client.url.trim().length < 3}>
          {busy ? "Researching…" : r ? "Re-run research" : "Research website"}
        </Button>
      }
    >
      {error && <p className="mb-2 text-sm text-risk-critical">{error}</p>}
      {!r && <p className="text-sm text-muted">Enter the client&apos;s website above to prepare for the meeting with public information.</p>}
      {r && (
        <div className="space-y-4 text-sm">
          {r.warnings.map((w) => (
            <p key={w} className="text-xs text-risk-high">
              {w}
            </p>
          ))}
          <div>
            <h3 className="font-semibold">{r.profile.name}</h3>
            <p className="text-muted">
              {r.profile.industry} · source: {r.generatedBy === "claude" ? "Claude analysis" : "keyword heuristics"}
            </p>
            <p className="mt-1">{r.profile.summary}</p>
            {r.profile.aiSignals.length > 0 && <p className="mt-1 text-xs text-muted">Signals: {r.profile.aiSignals.join(" · ")}</p>}
          </div>
          <div>
            <h3 className="mb-1 font-semibold">Potential AI opportunities</h3>
            <ul className="space-y-1">
              {r.opportunities.map((o) => (
                <li key={o.title}>
                  <strong>{o.title}</strong> <span className="text-xs text-muted">({o.impact} impact · depends on {o.foundations.join(", ")})</span>
                  <div className="text-muted">{o.rationale}</div>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-1 font-semibold">Questions to ask in the meeting</h3>
            <ul className="list-disc pl-5">
              {r.meetingQuestions.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ul>
          </div>
          <p className="text-xs text-muted">Sources: {r.sources.join(", ")}</p>
        </div>
      )}
    </Card>
  );
}

function isDiscoveryState(raw: unknown): raw is DiscoveryState {
  return typeof raw === "object" && raw !== null && (raw as { kind?: unknown }).kind === "dsamm-discovery";
}

export function Discovery() {
  const [state, setState] = usePersistentStore(store);
  const [tab, setTab] = useState<Tab>("client");
  const [narrativeBusy, setNarrativeBusy] = useState(false);
  const [narrativeError, setNarrativeError] = useState<string | null>(null);

  const tailoring = useMemo(() => ({ industry: state.client.industry, excludedIds: state.excludedIds }), [state.client.industry, state.excludedIds]);
  const questions = useMemo(() => questionsFor({ stage: "discovery", tailoring }), [tailoring]);
  const input: AssessmentInput = useMemo(
    () => ({ stage: "discovery", responses: { cxo: state.answers }, targets: state.targets, tailoring }),
    [state.answers, state.targets, tailoring],
  );
  const result = useMemo(() => assess(input), [input]);

  const setClient = (field: keyof DiscoveryState["client"], value: string): void =>
    setState((s) => ({ ...s, client: { ...s.client, [field]: value } }));
  const setSuccess = (field: keyof DiscoveryState["success"], value: string): void =>
    setState((s) => ({ ...s, success: { ...s.success, [field]: value } }));

  async function generate(): Promise<void> {
    setNarrativeBusy(true);
    setNarrativeError(null);
    try {
      const narrative = await requestNarrative(
        input,
        {
          industry: state.client.industry,
          successMeasures: `ROI: ${state.success.roi}\nKPIs: ${state.success.kpis}\nBudget: ${state.success.budget}`,
          notes: state.notes,
          opportunities: state.research?.opportunities.map((o) => o.title),
        },
        { orgNames: [state.client.name, state.research?.profile.name ?? ""], personNames: [state.client.cxoName, state.client.consultant] },
      );
      setState((s) => ({ ...s, narrative }));
    } catch (error: unknown) {
      setNarrativeError(error instanceof Error ? error.message : "Narrative failed.");
    } finally {
      setNarrativeBusy(false);
    }
  }

  return (
    <div>
      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Initial discovery</h1>
          <p className="text-sm text-muted">Stage 2 · Sales Consultant + CxO · 30 minutes</p>
        </div>
        <FileActions
          filename={`dsamm-discovery-${state.client.name || "client"}.json`}
          data={state}
          onLoad={(raw: unknown) => {
            if (!isDiscoveryState(raw)) return "Not a DSAMM discovery file.";
            setState({ ...INITIAL, ...raw });
            return null;
          }}
          onReset={() => store.reset()}
        />
      </div>
      <Tabs tabs={TABS} active={tab} onChange={setTab} />

      {tab === "client" && (
        <div className="space-y-6">
          <Card title="Client">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Organisation name">
                <input className={inputClass} value={state.client.name} onChange={(e) => setClient("name", e.target.value)} />
              </Field>
              <Field label="Website" hint="Public pages only (home, about, services).">
                <input className={inputClass} value={state.client.url} placeholder="example.co.nz" onChange={(e) => setClient("url", e.target.value)} />
              </Field>
              <Field label="CxO met">
                <input className={inputClass} value={state.client.cxoName} onChange={(e) => setClient("cxoName", e.target.value)} />
              </Field>
              <Field label="Sales Consultant">
                <input className={inputClass} value={state.client.consultant} onChange={(e) => setClient("consultant", e.target.value)} />
              </Field>
            </div>
          </Card>
          <ResearchPanel state={state} setState={setState} />
        </div>
      )}

      {tab === "questions" && (
        <div className="space-y-6">
          <Tailoring
            stage="discovery"
            industry={state.client.industry}
            excludedIds={state.excludedIds}
            onIndustry={(industry: string) => setClient("industry", industry)}
            onToggle={(id: string, included: boolean) =>
              setState((s) => ({ ...s, excludedIds: included ? s.excludedIds.filter((x) => x !== id) : [...s.excludedIds, id] }))
            }
          />
          <QuestionList
            stage="discovery"
            questions={questions}
            answers={state.answers}
            onAnswer={(id: string, answer: Answer) => setState((s) => ({ ...s, answers: { ...s.answers, [id]: answer } }))}
          />
        </div>
      )}

      {tab === "tobe" && (
        <div className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <OverallBadge index={result.overallIndex} band={result.band} capped={result.capped} />
            <Card>
              <ScoreBars result={result} />
            </Card>
          </div>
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
          <Card title="How success will be measured">
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="ROI expectation">
                <textarea className={inputClass} rows={3} value={state.success.roi} onChange={(e) => setSuccess("roi", e.target.value)} />
              </Field>
              <Field label="KPIs (with baseline & target)">
                <textarea className={inputClass} rows={3} value={state.success.kpis} onChange={(e) => setSuccess("kpis", e.target.value)} />
              </Field>
              <Field label="Budget">
                <textarea className={inputClass} rows={3} value={state.success.budget} onChange={(e) => setSuccess("budget", e.target.value)} />
              </Field>
            </div>
            <div className="mt-3">
              <Field label="Meeting notes" hint="Names, emails and phone numbers are tokenised before any AI processing.">
                <textarea className={inputClass} rows={4} value={state.notes} onChange={(e) => setState((s) => ({ ...s, notes: e.target.value }))} />
              </Field>
            </div>
          </Card>
        </div>
      )}

      {tab === "report" && (
        <div className="space-y-4">
          <div className="no-print flex flex-wrap items-center gap-3">
            <Button onClick={() => void generate()} disabled={narrativeBusy || result.overallIndex === null}>
              {narrativeBusy ? "Drafting narrative…" : state.narrative ? "Regenerate narrative" : "Draft narrative"}
            </Button>
            {narrativeError && <span className="text-sm text-risk-critical">{narrativeError}</span>}
          </div>
          <Report
            title="DSAMM initial discovery — AI readiness"
            clientName={state.client.name}
            preparedBy={state.client.consultant}
            result={result}
            narrative={state.narrative}
            opportunities={state.research?.opportunities.map((o) => o.title)}
            successMeasures={[
              { label: "ROI", value: state.success.roi },
              { label: "KPIs", value: state.success.kpis },
              { label: "Budget", value: state.success.budget },
            ]}
            showMiniProjects={false}
          />
        </div>
      )}
    </div>
  );
}
