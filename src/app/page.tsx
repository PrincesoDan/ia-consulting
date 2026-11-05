import Link from "next/link";

const STAGES = [
  {
    href: "/check",
    stage: "Stage 1",
    title: "Self-help maturity check",
    who: "For CxOs · 5 minutes · free",
    text: "Answer nine questions and get an instant, indicative AI-readiness score across six foundations.",
  },
  {
    href: "/discovery",
    stage: "Stage 2",
    title: "Initial discovery (As-Is vs To-Be)",
    who: "For Sales Consultants · 30-minute CxO meeting",
    text: "AI-assisted web research on the client, a short questionnaire, agreed success measures and a readiness score.",
  },
  {
    href: "/deep-dive",
    stage: "Stage 3",
    title: "Deep-dive assessment",
    who: "For Business Analysts & Data Scientists",
    text: "Interview stakeholders across 14 architecture dimensions; get risks, SWOT, narrative and mini-projects.",
  },
];

export default function Home() {
  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Increase the odds your AI project succeeds.</h1>
        <p className="max-w-2xl text-muted">
          Most AI initiatives fail in the “last mile” — not because of the technology, but because data, people, governance
          or strategy were not ready. DSAMM finds where your biggest risks are and which actions would most improve your
          chance of success, starting light and going deeper as you see value.
        </p>
        <Link href="/check" className="inline-block rounded-lg bg-brand px-5 py-2.5 font-medium text-brand-contrast hover:opacity-90">
          Start the free self-check
        </Link>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {STAGES.map((s) => (
          <Link key={s.href} href={s.href} className="group rounded-xl border border-border bg-surface p-5 transition hover:border-brand">
            <div className="text-xs font-semibold uppercase tracking-wide text-brand">{s.stage}</div>
            <h2 className="mt-1 text-lg font-semibold group-hover:text-brand">{s.title}</h2>
            <div className="mt-1 text-xs text-muted">{s.who}</div>
            <p className="mt-3 text-sm">{s.text}</p>
          </Link>
        ))}
      </section>

      <section className="rounded-xl border border-border bg-surface p-5 text-sm">
        <h2 className="mb-2 font-semibold">How scores work</h2>
        <p className="text-muted">
          Every answer maps to a maturity level from 1 (Initial) to 5 (Optimised). Scores are weighted averages, converted to
          a 0–100 index so organisations can be compared. A weak critical foundation (such as Data or Strategy) caps overall
          readiness — one weak link is enough to sink an AI project. AI only writes the narrative; it never changes a score.
        </p>
      </section>
    </div>
  );
}
