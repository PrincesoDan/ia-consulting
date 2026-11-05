"use client";

import { useMemo, useState, type FormEvent } from "react";
import { QuestionList } from "@/components/QuestionList";
import { ScoreBars } from "@/components/ScoreBars";
import { Button, Card, Field, OverallBadge, inputClass } from "@/components/ui";
import { createPersistentStore, usePersistentStore } from "@/lib/client/persistent-store";
import { assess, questionsFor } from "@/lib/dsamm/assess";
import { recommendActions } from "@/lib/dsamm/recommendations";
import type { Answer, Answers, AssessmentResult } from "@/lib/dsamm/types";

interface CheckState {
  answers: Answers;
  submitted: boolean;
}

const store = createPersistentStore<CheckState>("dsamm.check.v1", { answers: {}, submitted: false });
const QUESTIONS = questionsFor({ stage: "self-check" });

function LeadForm({ result }: { result: AssessmentResult }) {
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    const response = await fetch("/api/lead", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email"),
        company: form.get("company"),
        role: form.get("role") || undefined,
        consent: form.get("consent") === "on",
        overallIndex: result.overallIndex,
        band: result.band,
      }),
    }).catch(() => null);
    setBusy(false);
    if (!response) return setStatus("Network error — please try again.");
    const data = (await response.json().catch(() => ({}))) as { stored?: boolean; message?: string; error?: string };
    setStatus(data.stored ? "Thanks! An ERA consultant will be in touch to book your discovery session." : (data.message ?? data.error ?? "Something went wrong."));
  }

  return (
    <Card title="Want to know what to do next?">
      <p className="mb-4 text-sm text-muted">
        Book a free 30-minute discovery session. A consultant will research your organisation, agree success measures with you,
        and give you a more detailed readiness score.
      </p>
      <form onSubmit={(e) => void submit(e)} className="grid gap-3 sm:grid-cols-2">
        <Field label="Name">
          <input name="name" required className={inputClass} autoComplete="name" />
        </Field>
        <Field label="Work email">
          <input name="email" type="email" required className={inputClass} autoComplete="email" />
        </Field>
        <Field label="Organisation">
          <input name="company" required className={inputClass} autoComplete="organization" />
        </Field>
        <Field label="Role (optional)">
          <input name="role" className={inputClass} autoComplete="organization-title" />
        </Field>
        <label className="flex items-start gap-2 text-sm sm:col-span-2">
          <input type="checkbox" name="consent" required className="mt-1" />
          <span>I agree that ERA Group may contact me about this assessment. My individual answers are not sent.</span>
        </label>
        <div className="sm:col-span-2">
          <Button type="submit" disabled={busy}>
            {busy ? "Sending…" : "Book my discovery session"}
          </Button>
          {status && <p className="mt-2 text-sm">{status}</p>}
        </div>
      </form>
    </Card>
  );
}

export function SelfCheck() {
  const [state, setState] = usePersistentStore(store);
  const result = useMemo(() => assess({ stage: "self-check", responses: { self: state.answers } }), [state.answers]);
  const answered = Object.keys(state.answers).length;

  const setAnswer = (questionId: string, answer: Answer): void =>
    setState((s) => ({ ...s, answers: { ...s.answers, [questionId]: answer } }));

  if (state.submitted) {
    const actions = recommendActions(result, 3);
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold">Your indicative AI readiness</h1>
          <div className="no-print flex gap-2">
            <Button variant="secondary" onClick={() => setState((s) => ({ ...s, submitted: false }))}>
              Edit answers
            </Button>
            <Button variant="secondary" onClick={() => store.reset()}>
              Start over
            </Button>
          </div>
        </div>
        <OverallBadge index={result.overallIndex} band={result.band} capped={result.capped} />
        <Card title="By foundation">
          <ScoreBars result={result} />
        </Card>
        <Card title="Why this score">
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {result.reasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </Card>
        {actions.length > 0 && (
          <Card title="Your top three first steps">
            <ol className="list-decimal space-y-1 pl-5 text-sm">
              {actions.map((a) => (
                <li key={a.dimensionId}>{a.action}</li>
              ))}
            </ol>
          </Card>
        )}
        <div className="no-print">
          <LeadForm result={result} />
        </div>
        <p className="text-xs text-muted">
          This is a high-level, self-reported indication. A discovery session validates it with evidence and agreed success measures.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">AI readiness self-check</h1>
        <p className="text-sm text-muted">
          {QUESTIONS.length} questions · about 5 minutes · answers stay in your browser. Choose the statement closest to your
          organisation today. Not sure? Pick “Don&apos;t know”.
        </p>
      </header>
      <QuestionList stage="self-check" questions={QUESTIONS} answers={state.answers} onAnswer={setAnswer} showHelp={false} />
      <div className="sticky bottom-0 flex items-center justify-between gap-3 border-t border-border bg-background py-3">
        <span className="text-sm text-muted">
          {answered}/{QUESTIONS.length} answered
        </span>
        <Button disabled={answered === 0} onClick={() => setState((s) => ({ ...s, submitted: true }))}>
          See my result
        </Button>
      </div>
    </div>
  );
}
