> 🇬🇧 English · 🇪🇸 [Español](README.es.md)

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
- **Privacy by design.** Assessments live in the consultant's browser (localStorage + JSON export); there is no
  database. Before free text (notes, success measures, opportunities, organisation name) is sent for narrative
  generation, client names, people, emails, phone numbers and URLs are tokenised in the browser, and the LLM only sees
  placeholders. The research URL and Stage 1 lead details are sent in clear text because the server needs them.
- **Consumption-based cost.** Serverless Next.js, no database, no fixed fees. See [docs/architecture.md](docs/architecture.md).

## Quick start

```bash
npm install
cp .env.example .env.local   # optional: add ANTHROPIC_API_KEY, LEAD_WEBHOOK_URL
npm run dev                  # http://localhost:3000
```

| Command | Purpose |
|---|---|
| `npm test` / `npm run test:watch` | Unit tests (Vitest, 77): library, scoring, insights, anonymisation, SSRF guard, research, narrative |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |
| `npm run build` | Production build |

### Environment variables (all optional)

| Variable | Effect |
|---|---|
| `ANTHROPIC_API_KEY` | Enables Claude-written research briefings and narratives (`claude-opus-5-5`) |
| `DSAMM_LLM=off` | Forces the deterministic fallbacks even when a key is present |
| `LEAD_WEBHOOK_URL` | Receives Stage 1 leads as JSON (Make, Zapier, Power Automate, Sheets…); unset means leads are not stored |

Deploy: import the repo in Vercel (or any Node host) and set the env vars. Not deployed yet.

## Status

The MVP is complete and tested (lint, typecheck, build and 77/77 tests are clean). Still open:
- The live Claude path has not been exercised yet.
- There is no rate limiting on the API routes.
- The trials with ≥ 3 organisations and the weight calibration have not been done.

The prioritised backlog and the handoff notes for agents are in **[PLAN.md](PLAN.md)**.

## Documentation

- **[PLAN.md](PLAN.md)** — status, invariants, how to verify, prioritised backlog (start here)
- **[Technical reference](docs/technical-reference.md)** — every module, type, function, API contract, state shape and test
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
  schemas.ts          Zod contracts shared by browser and API
  assess.ts           single scoring entry point (browser + server)
src/lib/server/       research (scrape + Claude), narrative, SSRF guard, Claude client
src/lib/client/       localStorage store, JSON save/load, anonymised narrative request
src/components/       question list, score bars, report, tailoring, targets, file actions
src/app/              pages (check, discovery, deep-dive, library) and API routes (research, narrative, lead)
```
