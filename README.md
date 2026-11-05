# DSAMM — Data Science Architecture Maturity Model

MVP of a **staged AI-readiness assessment service** (ERA Group × University of Canterbury, DATA605 project ERA 1).
Before an organisation starts an AI project, DSAMM shows where the biggest risks are and which actions would most
improve the chance of success — starting light and going deeper as the client sees value.

| Stage | Tool | Who | What you get |
|---|---|---|---|
| 1 | `/check` — Self-help maturity check | CxO, alone, 5 min | Indicative score across 6 foundations, top 3 first steps, lead capture |
| 2 | `/discovery` — Initial discovery (As-Is vs To-Be) | Sales Consultant + CxO, 30 min | AI-assisted web research, readiness score, To-Be targets, ROI/KPIs/budget, draft report |
| 3 | `/deep-dive` — Deep-dive | Business Analyst + Data Scientist, stakeholder interviews | 14 architecture dimensions, disagreement detection, risk register, SWOT, mini-projects, draft narrative |
| — | `/library` — Question library | Everyone | 60 multiple-choice questions, filter by stage/industry, CSV export |

## Principles

- **Scores are deterministic and explainable.** Every number comes from the scoring model in
  [`src/lib/dsamm/scoring.ts`](src/lib/dsamm/scoring.ts) and carries human-readable reasons. The LLM only writes
  narrative from the computed result and is told never to change a number.
- **Works without AI.** No API key → keyword research and template narratives. Claude improves quality; it is not a dependency.
- **Privacy by design.** Assessments live in the consultant's browser (localStorage + JSON export). Client names,
  people, emails, phone numbers and URLs are tokenised in the browser before any text reaches the server or the LLM.
- **Consumption-based cost.** Serverless Next.js, no database, no fixed fees. See [docs/architecture.md](docs/architecture.md).

## Quick start

```bash
npm install
cp .env.example .env.local   # optional: add ANTHROPIC_API_KEY, LEAD_WEBHOOK_URL
npm run dev                  # http://localhost:3000
```

| Command | Purpose |
|---|---|
| `npm test` | Unit tests (Vitest) for library, scoring, insights, anonymisation, SSRF guard, narrative |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |
| `npm run build` | Production build |

Deploy: import the repo in Vercel (or any Node host), set the optional env vars, done.

## Documentation

- [Maturity model](docs/maturity-model.md) — dimensions, levels, question design
- [Scoring model](docs/scoring-model.md) — formulas, risk rules, weakest-link cap, calibration plan
- [Architecture & cost](docs/architecture.md)
- [Process playbook](docs/process-playbook.md) — how to run each stage, step by step
- [Trials protocol](docs/trials.md) — running the 3+ organisation trials and anonymising results
- [Project management](docs/project-management/) — plan, RACI, sprint template, contribution log
- Design & plan: [`docs/superpowers/`](docs/superpowers/)

## Code map

```
src/lib/dsamm/        domain core (pure, unit-tested)
  dimensions.ts       6 foundations + 14 architecture dimensions, weights, critical flags
  questions/          question library (foundations, deep-dive)
  library.ts          stage filtering, client tailoring, CSV export
  scoring.ts          aggregation, scoring, risk, gaps, priority, readiness band
  recommendations.ts  catalogue-based actions and mini-projects (catalogue.ts)
  swot.ts             SWOT draft
  anonymise.ts        tokenisation / de-tokenisation
src/lib/server/       research (scrape + Claude), narrative, SSRF guard
src/app/              pages (check, discovery, deep-dive, library) and API routes
```
