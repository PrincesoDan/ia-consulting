> 🇬🇧 English · 🇪🇸 [Español](PLAN.es.md)

# PLAN.md — Agent handoff and roadmap

> **Read this first.** It is the entry point for any agent (or person) picking up DSAMM. It records what is
> already built, the rules that must not be broken, how to verify your work, and what to do next.
> Keep it current: when you finish a backlog item, move it to "Done" and add anything new you learned.

**Last updated:** 2026-11-05 · **Branch:** `main` · **Remote:** `github.com/PrincesoDan/ia-consulting` (public)

## 1. What this project is

DSAMM (Data Science Architecture Maturity Model) is the MVP of a staged AI-readiness assessment service for ERA Group
(University of Canterbury DATA605 project "ERA 1"). The brief lives in `info/ERA1_DSAMM_Project_Description.md`. That
folder is **git-ignored and private**, so never commit it or quote it into the repo.

Three tools, one engine:

| Stage | Route | Purpose |
|---|---|---|
| 1 | `/check` | 9-question CxO self-check, instant score, lead capture |
| 2 | `/discovery` | Consultant + CxO meeting: web research, As-Is, To-Be, ROI/KPIs/budget, report |
| 3 | `/deep-dive` | Multi-stakeholder interviews over 14 architecture dimensions, risk register, SWOT, mini-projects |
| — | `/library` | Browse/filter/export the 60-question library |

## 2. Read order for a new agent

1. This file.
2. `AGENTS.md`: Next.js 16 has breaking changes. Read `node_modules/next/dist/docs/` before touching routes or config.
3. `docs/technical-reference.md`: module-by-module reference (types, functions, API contracts, state, tests).
4. `docs/scoring-model.md`: the formulas. **Change the code and this doc together.**
5. `docs/superpowers/specs/2026-11-05-dsamm-mvp-design.md`: the original design and its decisions.

## 3. Current status

All of the MVP below is implemented, committed and pushed (commits `7e23d0f` → `3acc5b3`).

| Area | State | Evidence |
|---|---|---|
| Maturity model: 6 foundations + 14 architecture dimensions | ✅ | `src/lib/dsamm/dimensions.ts` |
| Question library: 60 questions (9 self-check, 17 discovery, 43 deep-dive) | ✅ | `src/lib/dsamm/questions/` |
| Deterministic scoring, risk, weakest-link cap, disagreement, priority | ✅ | `src/lib/dsamm/scoring.ts` |
| Recommendations, mini-projects, SWOT | ✅ | `recommendations.ts`, `catalogue.ts`, `swot.ts` |
| Browser-side anonymisation | ✅ | `anonymise.ts`, `src/lib/client/narrative-client.ts` |
| Web research with SSRF guard, Claude + keyword fallback | ✅ (Claude path not exercised) | `src/lib/server/{safe-url,scrape,research}.ts` |
| Narrative: Claude + template fallback | ✅ (Claude path not exercised) | `src/lib/server/narrative.ts` |
| Lead webhook | ✅ (no webhook configured yet) | `src/app/api/lead/route.ts` |
| UI for the 4 routes, JSON save/load, print-to-PDF | ✅ | `src/app/*`, `src/components/*` |
| Docs: model, scoring, architecture, playbook, trials, PM | ✅ | `docs/` |
| Unit tests | ✅ 77/77 passing | `npm test` |
| Lint / typecheck / build | ✅ clean | see §5 |
| Real Claude API call | ❌ never run (no `ANTHROPIC_API_KEY` in this environment) | — |
| Deployment | ❌ not deployed | — |
| Trials with ≥ 3 organisations, calibration | ❌ human work, not started | `docs/trials.md` |

## 4. Invariants (do not break)

1. **Scores are deterministic.** No LLM output ever sets or changes a score, risk, band or priority. The LLM only writes
   text from an `AssessmentResult` that was already computed.
2. **The server re-scores.** `/api/narrative` calls `assess()` on the raw answers and ignores any client-sent score.
3. **Works without AI.** Every LLM feature has a deterministic fallback (`heuristicResearch`, `fallbackNarrative`).
   `generateNarrative` and `researchCompany` must never throw because of the LLM.
4. **No server-side storage of client data.** There is no database. State lives in the browser (`localStorage`) and in
   JSON files the consultant saves. Do not add persistence without an explicit decision.
5. **Tokenise before the LLM.** Free text (notes, success measures, opportunities, org name) is tokenised in the browser
   by `requestNarrative` before it is POSTed.
6. **SSRF guard on every fetch** of a user-supplied URL (`assertPublicHttpUrl`, re-checked on each redirect hop).
7. **Zod on every route body** (`src/lib/dsamm/schemas.ts` + `parseJson`).
8. **Single source of tunables.** Scoring constants live in `SCORING`; weights and critical flags live in `dimensions.ts`.
9. Code style: TypeScript strict, no `any` (use `unknown` and narrow), explicit parameter types, conventional commits,
   no secrets in git (`.env*` is ignored except `.env.example`).
10. **Docs are bilingual.** Every doc `X.md` (English) has a Spanish twin `X.es.md` (Chilean Spanish, never voseo).
    When you change one, update the other in the same commit. Exception: `docs/superpowers/`, which holds historical
    records kept in English only. The English version is canonical if the two disagree.

## 5. How to verify

```bash
npm install
npm test            # 77 tests, ~1 s
npm run lint
npm run typecheck
npm run build
npm run dev         # http://localhost:3000; smoke-test /check, /discovery, /deep-dive, /library
```

Manual checks worth repeating after UI or API changes:
- `/discovery` → "Research website" with a bare domain (e.g. `canterbury.ac.nz`) returns a profile, not "Invalid URL".
- `curl -X POST localhost:3000/api/research -H 'content-type: application/json' -d '{"url":"http://localhost"}'` → **400**.
- `/deep-dive` with two stakeholders answering a question 1 vs 5 → the question shows as disputed.
- With no key, narratives show "template" and no console errors.

## 6. Backlog (prioritised)

Each item: **why**, then the acceptance criterion. Pick from the top unless the user says otherwise.

### P0: before showing it to a real client
1. **Smoke-test the real Claude path.** The SDK calls compile but have never run.
   *Done when:* with `ANTHROPIC_API_KEY` set, one research call and one narrative call return `generatedBy: "claude"`.
   Record token usage and cost per call in `docs/architecture.md` (cost model). If the parse helper or beta flags are
   rejected, fix `src/lib/server/claude.ts` after checking the installed SDK (`node_modules/@anthropic-ai/sdk`). Do not guess.
2. **Rate-limit the paid routes.** `/api/research` and `/api/narrative` are unauthenticated and can each trigger an LLM
   call, so anyone with the URL can spend the API budget.
   *Done when:* there is a per-IP limit (or a shared consultant passcode via an env var) on both routes, with tests, and the
   choice is documented in `docs/architecture.md` → Security.
3. **Decide repo visibility.** The GitHub repo is public. The user has to decide this. Do not change it unasked.
4. **Deploy** (Vercel or similar) with `ANTHROPIC_API_KEY` and `LEAD_WEBHOOK_URL` set.
   *Done when:* the URL is in README and all four routes return 200.

### P1: product quality
5. **Lead webhook.** Configure `LEAD_WEBHOOK_URL` (Make/Zapier/Sheets) and verify that `/api/lead` returns `{stored:true}`.
6. **Component / E2E tests.** Only the pure logic is unit-tested today. Add Playwright (or Testing Library) for the three
   wizards: answer → score → report, JSON save/load round-trip, print view.
7. **Strict JSON import validation.** `isDiscoveryState` / `isDeepDiveState` only check `kind`/`version`, and then the file
   is spread over `INITIAL`. Validate the full shape with Zod, so a hand-edited file cannot break rendering.
8. **State migrations.** Storage keys are `dsamm.check.v1`, `dsamm.discovery.v1` and `dsamm.deep-dive.v1`. Any change to
   the state shape needs a `version` bump and a migration that keeps old saved JSON loadable.
9. **More industry add-on questions.** Today only `data-ind-retail`, `comp-ind-health` and `ad-ind-proc` exist, while
   `INDUSTRIES` lists 9 industries.

### P2: after trials (needs real data)
10. **Calibration** following `docs/scoring-model.md#calibration`: Cronbach's α per dimension, revise weights and thresholds
    in `SCORING` and `dimensions.ts`, with the evidence recorded in the PR.
11. **Anonymised sample reports** for the DATA605 report (see `docs/trials.md`).
12. Optional: Spanish/Māori UI copy. The UI is English today because the client and partner are in New Zealand.

## 7. Gotchas learned so far

- **Next.js 16.4 with `cacheComponents: true`.** Route segment `export const runtime` is not allowed. `maxDuration` is.
  Pages that read `localStorage` are client components behind a server `page.tsx` that only sets `metadata`.
- **Do not trust question counts per stage.** Discovery includes the self-check questions, so count unique ids with
  `getAllQuestions()`.
- **The critical-dimension risk bump applies only when base risk is not `low`.** Otherwise a 5/5 critical dimension
  would show medium risk.
- **`fallbackNarrative` names a "strongest area" only when scores are not flat.**
- **Research heuristics.** The name comes from `og:site_name`, then the title segment matching the domain, then the first
  segment. The industry is the regex with the most hits, not the first hit. Bare domains are normalised by `hostnameOf`.
- **Discovery only adopts the research-suggested industry if it is one of `INDUSTRIES`.**
- `next dev` rewrites the block in `AGENTS.md`. Commit it as-is.

## 8. Done log

| Date | What | Commit |
|---|---|---|
| 2026-11-05 | Scaffold Next.js 16 + Tailwind + Vitest | `7e23d0f` |
| 2026-11-05 | Domain core: model, library, scoring, insights, anonymisation | `4634c12` |
| 2026-11-05 | API: research (SSRF-safe), narrative, lead | `02cc93b` |
| 2026-11-05 | UI: check, discovery, deep-dive, library | `966cad0` |
| 2026-11-05 | Docs: model, scoring, architecture, playbook, trials, PM | `3acc5b3` |
| 2026-11-05 | Agent handoff (`PLAN.md`, `CLAUDE.md`), technical reference, README refresh | (uncommitted) |
| 2026-11-05 | Spanish versions (`*.es.md`) of README, PLAN and every doc outside `docs/superpowers/` | (uncommitted) |
