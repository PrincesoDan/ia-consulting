> 🇬🇧 English · 🇪🇸 [Español](scoring-model.es.md)

# DSAMM Scoring Model

Implemented in `src/lib/dsamm/scoring.ts`; all tunable constants are in the `SCORING` object. Tested in
`src/lib/dsamm/__tests__/scoring.test.ts`.

Design goals (from the research questions): **reliable** (same answers → same score, no LLM involvement),
**explainable** (every number carries reasons), **comparable** (0–100 index on a fixed scale and fixed dimensions).

## 1. Question score

Each answered option gives its level `L ∈ {1..5}`. “Don't know” is excluded.

With several respondents (deep-dive), the question score is the **mean** of respondents' levels, and the population
standard deviation is kept as `spread`. `spread ≥ 1.0` flags the question as **disputed** — stakeholders who disagree by
a whole level or more are a risk in their own right and an interview topic.

## 2. Dimension score

```
score_d    = Σ (q_score × q_weight) / Σ q_weight        over answered questions in d
coverage_d = answered questions / questions in d
index_d    = (score_d − 1) / 4 × 100                      (0–100)
```

No answers → `score = null`, `index = null` (never 0, never NaN).

## 3. Risk level

| score | base risk |
|---|---|
| < 2.0 | critical |
| < 2.75 | high |
| < 3.5 | medium |
| ≥ 3.5 | low |

Adjustments (each bumps one level, max critical):
- **Critical dimension** and base risk is not low — weakness there sinks AI projects on its own.
- **Coverage < 50 %** — we cannot vouch for what we did not hear.
- No answers at all → **high**.

## 4. Gap and priority

```
gap_d      = To-Be target − score_d                       (only when a target was agreed)
priority_d = max(0, target_eff − score_d) × weight_d × riskFactor
riskFactor = low 1 · medium 2 · high 3 · critical 4
target_eff = agreed target, or 4 (Managed) by default
```

Priority orders recommendations, mini-projects and the risk register.

## 5. Overall index and band

```
overall = Σ (index_d × weight_d) / Σ weight_d             over scored dimensions
```

| Index | Band |
|---|---|
| — | Insufficient data |
| 0–39 | Not ready |
| 40–59 | Emerging |
| 60–79 | Ready with caveats |
| 80–100 | Ready |

**Weakest-link cap:** if any critical dimension scores below 2.0, the band is capped at **Emerging** (the index itself is
not altered, so comparisons stay honest) and a reason is recorded. Rationale: an excellent cloud platform does not
compensate for absent data or no business case.

## 6. Explainability

Each dimension result includes `reasons` (average and evidence count, critical flag, low confidence, disputes, gap), and
the overall result includes reasons for the index, the cap and the top priority. These are shown on screen and in reports.

## 7. Comparability between organisations

- Same dimensions and weights for every client of a stage; tailoring only adds/removes questions *within* a dimension.
- Report the index together with **coverage**; compare only results with coverage ≥ 70 %.
- Stage 1 and 2 share the foundation scale, so a self-check can be compared with the later discovery of the same client.

## Calibration

Weights and thresholds are expert defaults. After the trials:
1. Record for each trial organisation the scores and the consultant's independent judgement (and later, project outcome).
2. Check internal consistency per dimension (Cronbach's α ≥ 0.7 across respondents); revise questions that do not correlate.
3. Adjust `SCORING` and dimension weights; every change is a reviewed commit with its evidence in the PR.
