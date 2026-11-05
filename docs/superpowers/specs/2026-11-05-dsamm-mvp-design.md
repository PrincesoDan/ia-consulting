# DSAMM MVP — Design

**Date:** 2026-11-05
**Source brief:** ERA 1 project description (DATA605, ERA Group) — kept privately in `info/` (git-ignored).

## Intent

Before an organisation starts an AI project, find where the biggest risks are and which
actions would most improve its chance of success. Deliver this as a **staged service**
(light → deep) backed by three ready-to-use tools, so a client sees value early and opts
into deeper (paid) stages.

## Goals

1. **Stage 1 – Self-help maturity check** (`/check`): public, ~12 questions, 5 minutes,
   instant indicative score per foundation, lead-capture CTA. Acts as lead generator.
2. **Stage 2 – Initial discovery** (`/discovery`): run by a Sales Consultant in a 30-minute
   CxO meeting. AI-assisted web research on the client (profile + AI opportunities),
   multiple-choice As-Is questions, To-Be targets, success measures (ROI, KPIs, budget),
   readiness score across six foundations: Literacy, Data, Cyber, Compliance,
   Change Management, Strategy.
3. **Stage 3 – Deep-dive** (`/deep-dive`): Business Analyst + Data Scientist interview
   several stakeholders across 14 architecture dimensions. The tool aggregates answers,
   scores, flags risks (including stakeholder disagreement), and drafts score, narrative,
   SWOT and mini-projects for the final report.
4. **Question library** (`/library`): browsable, filterable by stage/dimension/industry,
   exportable to CSV; questions are tailored per client (industry + manual exclusions).
5. **Scoring model**: reliable, explainable, comparable between organisations.
6. **Cost-efficient architecture**: serverless, consumption-based, no database, no fixed fees.
7. **Documented process** a non-expert can follow, plus project-management templates.

## Non-goals

- User accounts, multi-tenant storage, CRM. (Data stays on the consultant's device as
  JSON; leads go to an optional webhook.)
- Statistically validated weights — weights are expert defaults, documented and editable
  in one file, to be calibrated after trials.

## Anti-goals

- An LLM inventing the score. **Scores are deterministic**; the LLM only writes narrative
  from the computed result, and the tool works fully without an API key.
- Sending identifiable client data to third parties. Free text is tokenised before any
  LLM call.

## Decisions (builder's calls — the user asked not to be consulted)

- **Stack:** Next.js 16 (App Router) + TypeScript + Tailwind 4, deployable on Vercel
  (serverless, pay-per-use). Vitest for unit tests.
- **LLM:** Claude via `@anthropic-ai/sdk`, model `claude-opus-5-5`, structured output with
  Zod, server-side refusal fallback (`fallbacks: "default"`). Optional: without
  `ANTHROPIC_API_KEY` a deterministic template narrative is used.
- **Maturity scale:** 5 levels — 1 Initial, 2 Developing, 3 Defined, 4 Managed,
  5 Optimised — plus "Don't know" (excluded from the score, lowers confidence).
- **Persistence:** browser `localStorage` autosave + JSON export/import; printable report
  (browser print → PDF).
- **Language:** product UI and docs in English (client is a NZ university / global consultancy).

## Scoring model (summary — full spec in `docs/scoring-model.md`)

- Question score = chosen option level (1–5). Multiple respondents → mean per question;
  population std-dev ≥ 1.0 on a question flags **disagreement**.
- Dimension score = weighted mean of answered question scores; `coverage` = answered/total.
- Index (0–100) = (score − 1) / 4 × 100 → comparable across organisations.
- Overall = weight-averaged dimension indices. **Weakest-link cap:** if a *critical*
  dimension (Data, Strategy, Enterprise/Governance, Measurement & Value, Compliance,
  Cybersecurity) scores below 2.0, overall readiness band is capped at "Emerging".
- Risk level per dimension from its score: <2.0 critical, <2.75 high, <3.5 medium, else low;
  bumped one level when critical dimension, or coverage < 50 %.
- Gap = To-Be target − As-Is score; priority = gap × weight × risk factor.
- Bands: 0–39 Not ready · 40–59 Emerging · 60–79 Ready with caveats · 80–100 Ready.
- Every result carries human-readable `reasons` (explainability).

## What's left to the builder

Question wording, recommendation catalogue content, UI layout details.
