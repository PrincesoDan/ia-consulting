> 🇬🇧 English · 🇪🇸 [Español](trials.es.md)

# Trials Protocol (≥ 3 organisations)

## Selection

Aim for variety: at least one small (< 50 staff), one mid-size, and one regulated or data-intensive organisation.

## Per trial

1. **Consent**: written agreement covering purpose, data handled, anonymisation and publication in the DATA605 report.
2. Run Stage 1 with the CxO, then Stage 2, then Stage 3 (or a reduced deep-dive with ≥ 3 stakeholders).
3. Save each stage's JSON in the private trial folder (never in this repository).
4. Collect feedback using the form below.
5. Log findings and changes in the sprint record.

## Anonymisation before sharing

- The app tokenises organisation names, people, emails, phone numbers and URLs before any text goes to the LLM
  (`src/lib/dsamm/anonymise.ts`), but the saved JSON and printed report contain real names.
- For a shareable sample report: replace the organisation name with “Organisation A/B/C”, remove stakeholder names
  (keep roles), remove the website and any identifying narrative details, then print.
- Keep the token-to-name mapping only in the private trial folder; delete raw data at project end unless consent says otherwise.

## Feedback form (5-point scale + comments)

1. The questions were easy to understand.
2. The score matched my own view of our readiness.
3. The recommended actions are relevant and realistic.
4. The time required was reasonable for the value.
5. I would pay for the next stage. (Why / why not?)
6. What was missing? What would you remove?

## Evaluation

| Metric | Target |
|---|---|
| Completion time Stage 1 | ≤ 7 min median |
| Agreement “score matched my view” | ≥ 4 / 5 average |
| Consultant–tool agreement on top-3 risks | ≥ 2 of 3 |
| Conversion Stage 1 → Stage 2 | track; no target for MVP |

Results feed the calibration step in [scoring-model.md](scoring-model.md#calibration).
