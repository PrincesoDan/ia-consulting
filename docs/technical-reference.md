> 🇬🇧 English · 🇪🇸 [Español](technical-reference.es.md)

# DSAMM Technical Reference

A complete description of what is built: module by module, with types, functions, API contracts, client state,
data flows, tests and extension recipes. For *why* the model is shaped this way see
[maturity-model.md](maturity-model.md) and [scoring-model.md](scoring-model.md). For the roadmap and handoff rules see
[`PLAN.md`](../PLAN.md).

Contents:
1. Stack and repository layout
2. Domain core: `src/lib/dsamm/`
3. Server services: `src/lib/server/`
4. HTTP API
5. Client utilities: `src/lib/client/`
6. UI: pages and components
7. End-to-end data flows
8. Configuration and environment
9. Testing
10. Extension recipes
11. Security and privacy summary
12. Known limitations
13. Troubleshooting

---

## 1. Stack and repository layout

| Layer | Technology | Version (package.json) |
|---|---|---|
| Framework | Next.js App Router, `cacheComponents: true` | 16.4.5 |
| UI | React, Tailwind CSS 4 | 19.3.0 / ^4 |
| Language | TypeScript (strict) | ^5 |
| Validation | Zod (`z.email()` API, v4) | ^4.6.7 |
| HTML parsing | cheerio | ^1.2.0 |
| LLM | `@anthropic-ai/sdk`, model `claude-opus-5-5` | ^1.5.0 |
| Tests | Vitest (node environment) | ^3.2.7 |

```
.
├── PLAN.md                  agent handoff, status, backlog
├── AGENTS.md / CLAUDE.md    agent instructions (CLAUDE.md imports AGENTS.md + PLAN.md)
├── .env.example             ANTHROPIC_API_KEY, DSAMM_LLM, LEAD_WEBHOOK_URL
├── vitest.config.mts        alias @ → src, includes src/**/*.test.ts
├── docs/                    model, scoring, architecture, playbook, trials, PM, this file
├── info/                    PRIVATE brief (git-ignored)
└── src/
    ├── lib/dsamm/           pure domain core (no I/O): runs in browser and server
    ├── lib/server/          server-only services: scraping, SSRF guard, Claude, narrative
    ├── lib/client/          browser-only helpers: persistence, anonymised narrative request
    ├── components/          shared React components
    └── app/                 routes: /, /check, /discovery, /deep-dive, /library, /api/*
```

Dependency direction: `app → components → lib/client → lib/dsamm`, and `app/api → lib/server → lib/dsamm`.
`lib/dsamm` imports nothing from the other layers, which is why the same scoring runs in both places.

---

## 2. Domain core: `src/lib/dsamm/`

### 2.1 `types.ts`: vocabulary

| Type | Definition | Notes |
|---|---|---|
| `Stage` | `"self-check" \| "discovery" \| "deep-dive"` | One tool per stage |
| `Level` | `1 \| 2 \| 3 \| 4 \| 5` | Initial · Developing · Defined · Managed · Optimised |
| `Answer` | `Level \| null` | `null` = "Don't know" |
| `DimensionFamily` | `"foundation" \| "architecture"` | |
| `Dimension` | `{ id, name, family, description, weight, critical }` | |
| `QuestionOption` | `{ level: Level; label: string }` | |
| `Question` | `{ id, dimensionId, stages, text, help?, weight, options, industries? }` | `industries` absent means a core question |
| `Answers` | `Record<questionId, Answer>` | One respondent |
| `RespondentAnswers` | `Record<respondentId, Answers>` | Deep-dive: several stakeholders |
| `Targets` | `Record<dimensionId, Level>` | To-Be targets |
| `RiskLevel` | `"low" \| "medium" \| "high" \| "critical"` | |
| `ReadinessBand` | `"Insufficient data" \| "Not ready" \| "Emerging" \| "Ready with caveats" \| "Ready"` | |
| `QuestionAggregate` | `{ score: number\|null, answeredBy, dontKnow, spread }` | `spread` = population std-dev |
| `DimensionResult` | `{ dimensionId, name, score, index, coverage, risk, target, gap, priority, disagreements, reasons }` | `disagreements` holds question texts |
| `AssessmentResult` | `{ stage, dimensions, overallIndex, band, capped, coverage, reasons }` | |
| `Recommendation` | `{ dimensionId, action, priority, risk }` | |
| `MiniProject` | `{ title, dimensionIds, goal, effort: "S"\|"M"\|"L", weeks, successMeasure }` | |
| `Swot` | `{ strengths, weaknesses, opportunities, threats }` (string arrays) | |

### 2.2 `dimensions.ts`: the model

- `FOUNDATIONS: Dimension[]` (Stages 1–2), with id, weight and critical flag:
  - `literacy`: 1.0
  - `data`: 1.5, critical
  - `cyber`: 1.0, critical
  - `compliance`: 1.0, critical
  - `change`: 1.0
  - `strategy`: 1.5, critical
- `ARCHITECTURE: Dimension[]` (Stage 3), with id, weight and critical flag:
  - `governance`: 1.25, critical
  - `business`: 1.25
  - `arch-data`: 1.5, critical
  - `aiml`: 1.0
  - `cloud`: 0.75
  - `integration`: 1.0
  - `cybersecurity`: 1.0, critical
  - `infrastructure`: 0.75
  - `application`: 0.75
  - `standards`: 0.75
  - `documentation`: 0.75
  - `lifecycle`: 0.75
  - `skills`: 1.25
  - `value`: 1.25, critical
- `ALL_DIMENSIONS`: both lists, used to look up weights and names from a `dimensionId`.
- `LEVEL_NAMES: Record<number, string>`: 1 → "Initial" … 5 → "Optimised".

The rationale for the weights and critical flags is in [maturity-model.md](maturity-model.md).

### 2.3 `questions/`: the library

| File | Export | Content |
|---|---|---|
| `build.ts` | `q(spec: QuestionSpec): Question` | Builder. `levels` is a 5-tuple of labels, so levels cannot be mis-numbered. `weight` defaults to 1 |
| `foundations.ts` | `FOUNDATION_QUESTIONS: Question[]` | 17 questions over the 6 foundations. 9 are tagged `self-check`. All 17 are `discovery`, including the industry add-ons `data-ind-retail` and `comp-ind-health` |
| `deep-dive.ts` | `DEEP_DIVE_QUESTIONS: Question[]` | 3 per architecture dimension (42) plus `ad-ind-proc` (procurement). Generated from a `BANK` table keyed by dimension id |

Counts per stage, measured with `getQuestions(stage)`. Core questions are those without `industries`.

| Stage | Questions | Core |
|---|---|---|
| self-check | 9 | 9 |
| discovery | 17 | 15 |
| deep-dive | 43 | 42 |
| unique total (`getAllQuestions()`) | 60 | |

### 2.4 `library.ts`: stage filtering, tailoring, export

| Export | Signature | Behaviour |
|---|---|---|
| `STAGES` | `Stage[]` | Ordered list of the three stages |
| `INDUSTRIES` | readonly tuple | `general, procurement, retail, manufacturing, healthcare, finance, public-sector, education, logistics` |
| `getDimensions` | `(stage: Stage) => Dimension[]` | `ARCHITECTURE` for deep-dive, otherwise `FOUNDATIONS` |
| `getQuestions` | `(stage: Stage) => Question[]` | Questions whose `stages` include `stage` (core and industry questions) |
| `getAllQuestions` | `() => Question[]` | Every question once |
| `TailoringOptions` | `{ industry?: string; excludedIds?: string[] }` | |
| `tailorQuestions` | `(questions, options) => Question[]` | Keeps core questions, keeps industry questions only when `options.industry` matches, and removes `excludedIds` (exclusion wins) |
| `toCsv` | `(questions) => string` | Columns: `id, stages, dimension, question, industries, weight, level_1..level_5`. Lists are joined with `\|`. Cells with `" , \n` are quoted |

### 2.5 `scoring.ts`: the deterministic engine

The full formulas are in [scoring-model.md](scoring-model.md). The API:

| Export | Signature | Notes |
|---|---|---|
| `SCORING` | constants object | Defined below |
| `levelToIndex` | `(score: number) => number` | `(score − 1) / 4 × 100`, 1 decimal |
| `bandFor` | `(index: number \| null) => ReadinessBand` | `null` → "Insufficient data" |
| `riskFor` | `(score: number \| null, critical: boolean, coverage: number) => RiskLevel` | `null` → high. The critical bump applies only if base risk ≠ low. The low-coverage bump applies independently |
| `aggregateResponses` | `(responses: RespondentAnswers) => Record<string, QuestionAggregate>` | Mean and population std-dev per question. `null` answers are counted in `dontKnow` |
| `ScoreInput` | `{ stage, questions, responses, targets? }` | |
| `scoreAssessment` | `(input: ScoreInput) => AssessmentResult` | Per-dimension score, coverage, risk, gap, priority, disagreements and reasons; then the weighted overall index, the band, the weakest-link cap and the overall reasons |

`SCORING` constants:
- `weakestLinkThreshold`: 2.0
- `disagreementSpread`: 1.0
- `lowCoverage`: 0.5
- `defaultTarget`: 4
- `riskFactor`: low 1, medium 2, high 3, critical 4
- `bands`: Ready ≥ 80, Ready with caveats ≥ 60, Emerging ≥ 40, otherwise Not ready

Guarantees, pinned by tests:
- No answers gives `score = null`, `index = null` and band "Insufficient data". Never `NaN` or 0.
- The weakest-link cap lowers only the **band**, never `overallIndex`, and sets `capped = true` with a reason.
- Priority is `max(0, target_eff − score) × weight × riskFactor`, where `target_eff` is the agreed target or 4. An
  unscored dimension uses `target_eff − 1` as its gap.

### 2.6 `assess.ts`: single entry point

| Export | Signature | Notes |
|---|---|---|
| `questionsFor` | `(input: Pick<AssessmentInput, "stage" \| "tailoring">) => Question[]` | `getQuestions` followed by `tailorQuestions` |
| `assess` | `(input: AssessmentInput) => AssessmentResult` | Used by the browser **and** by `/api/narrative`, so the report always matches the screen |

### 2.7 `catalogue.ts` and `recommendations.ts`: actions and mini-projects

- `CatalogueEntry` has `{ foundation, improve, optimise, project }`. `CATALOGUE: Record<dimensionId, CatalogueEntry>`
  covers all 20 dimensions with expert-written actions and one mini-project each.
- `recommendActions(result, limit = 5): Recommendation[]` takes the dimensions with `priority > 0`, sorted by priority,
  and picks the action by score:
  - below 2.5, or unscored: `foundation`
  - below 3.5: `improve`
  - otherwise: `optimise`
- `buildMiniProjects(result): MiniProject[]` returns at most 5 projects, for dimensions with `priority > 0` and risk ≠ low.

The LLM may rephrase these in the narrative, but every recommendation traces back to the catalogue.

### 2.8 `swot.ts`

`buildSwot(result, externalOpportunities = []): Swot` builds each quadrant deterministically:

| Quadrant | Source |
|---|---|
| Strengths | score ≥ 3.5 |
| Weaknesses | score < 2.5, or unscored |
| Opportunities | research opportunities, plus "quick wins" (0 < gap ≤ 1.5) |
| Threats | critical risks, disputed dimensions, the weakest-link cap, coverage < 0.5 |

No quadrant is ever empty: each has a neutral default sentence.

### 2.9 `anonymise.ts`

| Export | Signature |
|---|---|
| `TokenMapping` | `Record<token, original>` |
| `AnonymiseOptions` | `{ orgNames: string[]; personNames: string[] }` |
| `anonymise` | `(text, options, existing = {}) => { text, mapping }` |
| `deanonymise` | `(text, mapping) => string` |

Order of replacement: EMAIL, URL and PHONE patterns first, then org names, then person names. Patterns go first because
an email contains the org's domain. Names are replaced longest-first and case-insensitively.

Tokens look like `[ORG_1]`, `[PERSON_2]`, `[EMAIL_1]`. Passing `existing` keeps the numbering consistent across fields.
The phone regex leaves years, amounts and percentages untouched.

### 2.10 `schemas.ts`: Zod contracts shared by client and server

| Schema | Shape |
|---|---|
| `AssessmentInputSchema` | `{ stage, responses: Record<id, Record<id, 1..5 \| null>> (≤ 50 respondents), targets?, tailoring?: { industry? (≤40), excludedIds? (≤200) } }`. Ids are 1–64 chars |
| `NarrativeRequestSchema` | `AssessmentInputSchema` plus `context: { orgLabel ≤80, industry? ≤40, successMeasures? ≤4000, notes? ≤8000, opportunities? ≤20 × ≤300 }` |
| `ResearchRequestSchema` | `{ url: string 3..500 }` |
| `LeadRequestSchema` | `{ name, email (z.email), company, role?, consent: true, overallIndex: 0..100 \| null, band }` |

---

## 3. Server services: `src/lib/server/`

### 3.1 `safe-url.ts`: SSRF guard
- `UnsafeUrlError extends Error`
- `Resolver = (hostname) => Promise<string[]>`. The default is `dns.lookup(..., { all: true })`. Tests inject their own.
- `isPrivateAddress(ip): boolean` returns true for:
  - IPv4: 0/8, 10/8, 100.64/10 (CGNAT), 127/8, 169.254/16 (incl. cloud metadata), 172.16/12, 192.0.0/24,
    192.168/16, 198.18/15, 224/4, 240/4
  - IPv6: `::`, `::1`, `fc..`/`fd..`, `fe8..`–`feb..`, `ff..`, and IPv4-mapped addresses
  - anything that is not an IP
- `assertPublicHttpUrl(raw, resolve?) => Promise<string>` checks, in order:
  1. Adds `https://` when there is no scheme.
  2. Requires http(s) and no credentials in the URL.
  3. Rejects `localhost`, `*.localhost` and `*.internal`.
  4. Resolves DNS and rejects if any address is private.

  It returns the normalised URL.

### 3.2 `scrape.ts`
- `ExtractedPage { url, title, siteName, description, headings, text, links }`
- `extractPage(html, baseUrl): ExtractedPage` is pure, so it can be unit-tested.
  - Strips `script, style, noscript, svg, iframe, nav, footer`.
  - Keeps up to 30 headings and drops nav words such as "Menu" or "Skip to content".
  - Keeps at most 6000 characters of text.
  - `links` holds only same-origin company pages (about, services, solutions, products…).
- `scrapeSite(rawUrl): Promise<ExtractedPage[]>` fetches the home page plus up to 3 company pages. Extra pages are
  best-effort (`Promise.allSettled`).
- The private `fetchHtml` uses `redirect: "manual"` and **re-validates every hop** (at most 3).
  - Timeout: 8 s. Body limit: 1.5 MB. Only HTML responses are accepted.
  - User-agent: `DSAMM-Discovery/1.0`.

### 3.3 `claude.ts`
- `CLAUDE_MODEL = "claude-opus-5-5"`.
- `isLlmEnabled()` is true when `ANTHROPIC_API_KEY` or `ANTHROPIC_AUTH_TOKEN` is set and `DSAMM_LLM !== "off"`.
- `LlmUnavailableError extends Error`.
- `callStructured(system, user, schema)` calls `client.beta.messages.parse` with:
  - `max_tokens: 16000`
  - beta `server-side-fallback-2026-07-01` with `fallbacks: "default"`
  - `output_config: { effort: "medium", format: betaZodOutputFormat(schema) }`

  It throws `LlmUnavailableError` on `refusal`, on `max_tokens`, or when there is no parsed output.
  ⚠️ This path has never run against the live API (see PLAN.md, P0-1).

### 3.4 `research.ts`
- `ResearchSchema` is what Claude must return:
  - `profile { name, summary, industry, offerings[], aiSignals[] }`
  - `opportunities[] { title, rationale, impact: low|medium|high, foundations: foundation id[] }`
  - `meetingQuestions[]`
- `Research` is `ResearchSchema` plus `{ sources[], generatedBy: "claude" | "heuristic", warnings[] }`.
- `heuristicResearch(pages, url): Research` is the keyword fallback:
  - **Opportunities:** 9 regex rules (customer service, invoices, procurement, inventory, marketing, contracts, sales,
    maintenance, healthcare). It always returns at least 2; "Internal knowledge assistant" is the filler.
  - **Name:** `og:site_name`, else the title segment containing the domain label, else the first title segment, else
    the hostname.
  - **Industry:** the regex with the most hits. Education is checked first, and the default is `general`.
- `researchCompany(url)` scrapes, builds the heuristic result and, if the LLM is enabled, asks Claude. The website
  content is wrapped in `<website_content>` and the model is told to use only that content. On any LLM error it returns
  the heuristic result with a warning.

### 3.5 `narrative.ts`
- `NarrativeSchema`: `{ executiveSummary, keyFindings[], dimensionNarratives[{ dimensionId, text }], suggestedActions[] }`.
- `Narrative` is `NarrativeSchema` plus `{ generatedBy: "claude" | "template", warnings[] }`.
- `NarrativeContext`: `{ orgLabel (already tokenised), industry?, successMeasures?, notes?, opportunities? }`.
- `fallbackNarrative(result, context)` is the template. It produces:
  - a summary with the index, the band and the top-3 priority areas;
  - the strongest area, only when scores are not flat;
  - a note on the weakest-link cap;
  - one line per dimension;
  - actions from `recommendActions`.
- `generateNarrative(result, context)` **never throws**.
  - It sends Claude the result, 8 recommendations and the mini-projects inside `<assessment>`.
  - The system prompt forbids changing numbers and requires tokens to be kept verbatim. Output is NZ/British English.
  - If the call fails, it returns the template with a warning.

### 3.6 `http.ts`
- `Parsed<T> = { ok: true; data } | { ok: false; response }`
- `parseJson(request, schema)` returns a ready-made 400 response for invalid JSON, or for a schema mismatch with up to
  10 Zod issues.

---

## 4. HTTP API

All routes are `POST`, take a JSON body and return JSON. All are unauthenticated (see §12).

### `POST /api/research` (`src/app/api/research/route.ts`, `maxDuration = 60`)
| | |
|---|---|
| Body | `{ "url": "acme.co.nz" }` |
| 200 | `Research` (see 3.4) |
| 400 | Invalid body, or `UnsafeUrlError` (`{ error }`) |
| 502 | Fetch or parse failure (`{ error }`) |

### `POST /api/narrative` (`src/app/api/narrative/route.ts`, `maxDuration = 60`)
| | |
|---|---|
| Body | `NarrativeRequestSchema`: raw answers plus tokenised context |
| 200 | `{ result: AssessmentResult, narrative: Narrative }`. `result` is **recomputed on the server** |
| 400 | Invalid body |

### `POST /api/lead` (`src/app/api/lead/route.ts`)
| | |
|---|---|
| Body | `LeadRequestSchema` (does not include individual answers) |
| 200 | `{ stored: true }`: forwarded to `LEAD_WEBHOOK_URL` (8 s timeout) with `source: "dsamm-self-check"` and `receivedAt` added |
| 202 | `{ stored: false, message }`: no webhook configured |
| 400 | Invalid body (e.g. `consent` not `true`, bad email) |
| 502 | The webhook failed |

Example:
```bash
curl -s localhost:3000/api/narrative -H 'content-type: application/json' -d '{
  "stage":"self-check",
  "responses":{"cxo":{"lit-1":3}},
  "context":{"orgLabel":"[ORG_1]"}
}'
```
(Question ids are listed at `/library` or in the CSV export.)

---

## 5. Client utilities: `src/lib/client/`

### `persistent-store.ts`
- `createPersistentStore<T>(key, initial): PersistentStore<T>` returns `{ subscribe, getSnapshot, getServerSnapshot, set, reset }`.
  - It reads `localStorage[key]` lazily and merges it over `initial`.
  - Every access to storage is wrapped in try/catch (private mode, blocked storage), so the app still works in memory.
- `usePersistentStore(store): [T, set]` wraps `useSyncExternalStore`. This makes it SSR-safe: the server renders `initial`.
- `downloadFile(filename, content, type?)` and `readJsonFile(file)` support JSON save and load.

Storage keys:

| Key | Owner | State |
|---|---|---|
| `dsamm.check.v1` | `/check` | `{ answers, submitted }` |
| `dsamm.discovery.v1` | `/discovery` | `DiscoveryState`: `kind: "dsamm-discovery"`, `version: 1`, `client { name, url, industry, cxoName, consultant }`, `research`, `answers`, `targets`, `success { roi, kpis, budget }`, `notes`, `excludedIds`, `narrative` |
| `dsamm.deep-dive.v1` | `/deep-dive` | `DeepDiveState`: `kind: "dsamm-deep-dive"`, `version: 1`, `client { name, industry, analyst, dataScientist, salesManager }`, `stakeholders[{ id, name, role }]`, `activeStakeholder`, `responses`, `targets`, `excludedIds`, `notes`, `narrative` |

The saved JSON file has exactly this state. Loading it checks `kind` and `version`, then merges the file over `INITIAL`.

### `narrative-client.ts`
- `requestNarrative(input, text, names): Promise<Narrative>`:
  1. Tokenises the org label, success measures, notes and opportunities with one shared mapping.
  2. POSTs to `/api/narrative`.
  3. Runs `deanonymise` on every text field of the response.
- The mapping never leaves the browser.

---

## 6. UI: pages and components

| Route | Files | Tabs and behaviour |
|---|---|---|
| `/` | `app/page.tsx` | Landing: the three stages and the library |
| `/check` | `check/page.tsx` → `SelfCheck.tsx` | 9 questions → index, band, bars, top 3 first steps → lead form (`/api/lead`) |
| `/discovery` | `discovery/page.tsx` → `Discovery.tsx` | **Client & research** (`/api/research`; adopts the suggested industry only if it is in `INDUSTRIES`) · **As-Is questions** (tailoring + questions) · **To-Be & success** (targets, ROI/KPIs/budget, notes) · **Report** |
| `/deep-dive` | `deep-dive/page.tsx` → `DeepDive.tsx` | **Setup & stakeholders** · **Interviews** (pick the active stakeholder) · **Scores & To-Be** (disputed questions, coverage, targets, notes) · **Report** (SWOT and mini-projects) |
| `/library` | `library/page.tsx` → `LibraryBrowser.tsx` | Filter by stage and industry, CSV download |

Each `page.tsx` is a server component that only exports `metadata`. The interactive part is a client component.

| Component | Responsibility |
|---|---|
| `ui.tsx` | Design primitives: `Card`, `Button`, `RiskChip`, `riskBarClass`, `OverallBadge`, `Field`, `inputClass`, `Tabs` |
| `QuestionList.tsx` | Questions grouped by dimension, level options plus "Don't know", optional help |
| `ScoreBars.tsx` | One bar per dimension (index, risk colour); optional reasons |
| `Tailoring.tsx` | Industry select and per-question exclusion checkboxes |
| `TargetsEditor.tsx` | To-Be level per dimension |
| `Report.tsx` | Printable report. Props: `title, clientName, preparedBy, result, narrative, opportunities?, successMeasures?, showSwot?, showMiniProjects?` |
| `FileActions.tsx` | Save JSON · Load JSON (`onLoad` returns an error string or `null`) · Print / PDF · New (asks for confirmation) |

Styling: the design tokens and dark mode are in `app/globals.css`. Print CSS hides `.no-print` elements.

---

## 7. End-to-end data flows

**Self-check**
answers → `assess({ stage: "self-check" })` (in the browser) → result on screen → the lead form POSTs name, email,
company, role, consent, index and band → the webhook.

**Discovery**
1. URL → `/api/research`
2. → `assertPublicHttpUrl` → `scrapeSite` → `heuristicResearch`, and Claude if enabled
3. → briefing (profile, opportunities, meeting questions)
4. The As-Is answers and the targets are scored live in the browser.
5. Report → `requestNarrative` (tokenise) → `/api/narrative` → `assess()` again on the server → `generateNarrative`
6. → de-tokenise → `Report` → print to PDF and save JSON.

**Deep-dive**
1. Each stakeholder's answers are stored under `responses[stakeholderId]`.
2. `aggregateResponses` computes the mean and spread per question, which drives the disputed-question flag.
3. Scores, risk register, SWOT (`buildSwot`), mini-projects (`buildMiniProjects`), then narrative as in Discovery.

---

## 8. Configuration and environment

| Variable | Default | Effect |
|---|---|---|
| `ANTHROPIC_API_KEY` (or `ANTHROPIC_AUTH_TOKEN`) | unset | Enables the Claude research and narrative |
| `DSAMM_LLM` | unset | `off` forces the deterministic fallbacks |
| `LEAD_WEBHOOK_URL` | unset | Where Stage 1 leads are forwarded. Unset → 202, not stored |

Put them in `.env.local` locally and in the host's environment settings when deployed. `.env*` is git-ignored except
`.env.example`.

To change the model or the cost profile, edit `CLAUDE_MODEL` and the `effort` value in `src/lib/server/claude.ts`.

---

## 9. Testing

`npm test` runs Vitest: 7 files, 77 tests, about 1 s, in a node environment with no network.

| File | Suites | What is pinned |
|---|---|---|
| `dsamm/__tests__/library.test.ts` | question library, `tailorQuestions`, `toCsv` | Valid dimension refs, unique ids, exactly one option per level, every dimension covered, self-check size, tailoring rules, CSV escaping |
| `dsamm/__tests__/scoring.test.ts` | `levelToIndex`, `bandFor`, `riskFor`, `aggregateResponses`, `scoreAssessment` | Index maths, band edges, risk bumps (incl. the 5/5 critical case), no NaN on empty input, weakest-link cap, disagreement, priority order |
| `dsamm/__tests__/insights.test.ts` | `recommendActions`, `buildMiniProjects`, `buildSwot` | Ordering, limits, low-risk exclusion, non-empty quadrants |
| `dsamm/__tests__/anonymise.test.ts` | `anonymise` | Email, URL, phone, org and person tokens; years and amounts survive; round-trip |
| `server/__tests__/safe-url.test.ts` | `isPrivateAddress`, `assertPublicHttpUrl` | Private ranges, IPv6, mapped IPv4, schemes, credentials, DNS-to-private |
| `server/__tests__/content.test.ts` | `extractPage`, `heuristicResearch`, narrative | Script stripping, same-origin company links, name (incl. `og:site_name`) and industry guessing, bare domain, template narrative, flat scores, no-key fallback |
| `client/__tests__/narrative-client.test.ts` | `requestNarrative` | No real name, email or phone reaches the request body; names are restored in the result |

Not covered yet: React components, full browser flows and the live Claude call. See PLAN.md, P0-1 and P1-6.

---

## 10. Extension recipes

**Add a question**
1. Append a `q({...})` entry to `questions/foundations.ts` or to the `BANK` in `questions/deep-dive.ts`.
2. Follow the design rules in [maturity-model.md](maturity-model.md): give exactly 5 labels ordered from level 1 to 5,
   and use a unique id.
3. Set `industries: [...]` only for an industry add-on.
4. Run `npm test`. The library tests enforce the structure.

**Add an industry**
1. Add it to `INDUSTRIES` in `library.ts`.
2. Optionally add a regex to `INDUSTRIES` in `research.ts`, so research can suggest it.
3. Add at least one add-on question tagged with it.

**Add or reweight a dimension**
1. Edit `dimensions.ts`.
2. Add a `CATALOGUE` entry, which `recommendActions` and `buildMiniProjects` need.
3. Add ≥ 1 question.
4. Update the tables in `maturity-model.md`.
5. Explain the evidence in the commit.

**Change a scoring rule**
1. Change `SCORING`, or the function in `scoring.ts`.
2. Add a test.
3. Update `scoring-model.md` in the same commit.

Remember that saved client results will change when they are re-scored.

**Change the saved state shape**
1. Bump `version` and the storage key suffix.
2. Add a migration in the page's `onLoad`, so older JSON files still load.

---

## 11. Security and privacy summary

| Threat | Control | Where |
|---|---|---|
| SSRF through research | DNS-resolved private-IP check, re-checked on every redirect; size and time limits | `safe-url.ts`, `scrape.ts` |
| Malformed or oversized input | Zod schemas with length and count caps | `schemas.ts`, `http.ts` |
| Prompt injection from websites | Content wrapped as data; "use only supplied content"; the LLM cannot change scores | `research.ts`, `narrative.ts` |
| Client data leakage to the LLM | Browser-side tokenisation; the mapping stays local | `narrative-client.ts`, `anonymise.ts` |
| Data at rest | No server storage; localStorage and consultant-held JSON | `persistent-store.ts` |
| Secrets | Env vars only; `.env*` git-ignored | `.gitignore`, `.env.example` |

Two caveats:
- The research URL and the lead details are sent to the server in clear text, because they are needed there.
- Saved JSON and printed reports contain real names. Anonymise them before sharing (see [trials.md](trials.md)).

---

## 12. Known limitations

- The live Claude path has never been exercised.
- The API routes are unauthenticated and have no rate limiting.
- JSON import checks only `kind` and `version`.
- There are no component or E2E tests.
- Only 3 industry add-on questions exist.
- Weights and thresholds are uncalibrated expert defaults.
- The UI is English only.

The prioritised plan is in [`PLAN.md`](../PLAN.md) §6.

## 13. Troubleshooting

| Symptom | Cause / fix |
|---|---|
| Narrative says "template" | No API key, `DSAMM_LLM=off`, or an LLM error. Read `narrative.warnings` |
| Research: "Host could not be resolved" / "Private or internal addresses…" | DNS failure, or the SSRF guard rejected the address. Expected for intranet sites |
| Research: "… is not an HTML page" / HTTP 4xx | The site blocks bots or returns non-HTML. Run the meeting without research |
| "Not a DSAMM discovery file." on load | Wrong file type, or `kind`/`version` mismatch |
| State lost between sessions | The browser blocks storage (private mode). Use Save JSON |
| Build error about `runtime` export | Not allowed with `cacheComponents`. Use `maxDuration` only |
