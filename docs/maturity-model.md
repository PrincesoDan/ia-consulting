> 🇬🇧 English · 🇪🇸 [Español](maturity-model.es.md)

# DSAMM Maturity Model

## Levels

Every question offers five statements, each mapped to one level, plus “Don't know”.

| Level | Name | Meaning |
|---|---|---|
| 1 | Initial | Ad hoc, undocumented, dependent on individuals |
| 2 | Developing | Recognised need, isolated or reactive efforts |
| 3 | Defined | Documented and applied in key areas |
| 4 | Managed | Measured, owned and consistently applied — the default AI-ready target |
| 5 | Optimised | Continuously improved, automated, strategic |

“Don't know” is never scored as a level: it lowers *coverage* (confidence) and is itself a finding.

## Readiness foundations — Stages 1 and 2

| Dimension | Weight | Critical | What it asks |
|---|---|---|---|
| AI Literacy | 1.0 | | Do leaders and staff understand what AI can and cannot do? |
| Data | 1.5 | ✔ | Is the data AI needs available, trusted and owned? |
| Cyber Security | 1.0 | ✔ | Can data, models and AI-enabled processes be protected? |
| Compliance | 1.0 | ✔ | Are privacy, regulatory and ethical guardrails in place? |
| Change Management | 1.0 | | Can the organisation get people to adopt new ways of working? |
| Strategy | 1.5 | ✔ | Is there a business case, sponsor, budget and success measure? |

## Architecture dimensions — Stage 3

| Dimension | Weight | Critical |
|---|---|---|
| Enterprise / Governance | 1.25 | ✔ |
| Business | 1.25 | |
| Data | 1.5 | ✔ |
| AI / ML | 1.0 | |
| Cloud | 0.75 | |
| Integration | 1.0 | |
| Cybersecurity | 1.0 | ✔ |
| Infrastructure | 0.75 | |
| Application | 0.75 | |
| Technology Standards & Platforms | 0.75 | |
| Repository & Documentation | 0.75 | |
| Lifecycle & Technical Debt | 0.75 | |
| Capability & Skills | 1.25 | |
| Measurement & Value | 1.25 | ✔ |

**Why these weights / critical flags.** Data and business case (Strategy, Measurement & Value) carry the most weight
because the most common reasons AI projects are abandoned are data that is not AI-ready and an unclear link to value
(Gartner, 2025). Governance, Compliance and Cybersecurity are *critical* because a failure there stops a project
regardless of technical quality (NIST AI RMF 1.0; ISO/IEC 42001). Weights are expert defaults, held in
`src/lib/dsamm/dimensions.ts`, to be calibrated after trials (see [scoring-model.md](scoring-model.md#calibration)).

## Question library

- Source: `src/lib/dsamm/questions/`. Browse and export at `/library`.
- **Self-check** questions are phrased for a CxO answering alone (9 questions, every foundation covered).
- **Discovery** questions add depth for the 30-minute meeting (15 core + industry add-ons).
- **Deep-dive** questions: 3 per architecture dimension (42 core + industry add-ons), asked to each stakeholder.

### Design rules for new questions

1. One topic per question; observable behaviour, not opinion (“Are baselines measured?” rather than “Do you value data?”).
2. Five mutually exclusive statements ordered from Initial to Optimised — written so a non-expert can pick one in under 30 seconds.
3. Level 4 must describe what “AI-ready” looks like for that topic.
4. Add `help` when the interviewer needs context; add `weight` > 1 only with a documented reason.
5. Industry-specific questions set `industries: [...]`; core questions leave it empty.
6. Run `npm test` — the library tests enforce valid dimensions, unique ids and exactly one option per level.

### Tailoring per client

In Discovery and Deep-dive, “Tailor questions for this client” selects an industry (adding its questions) and lets the
consultant untick questions that do not apply. Excluded questions do not count against coverage.
