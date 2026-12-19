> 🇬🇧 English · 🇪🇸 [Español](process-playbook.es.md)

# DSAMM Process Playbook

A step-by-step guide to running the staged service. No data-science background is needed for Stages 1–2.

## Stage 1 — Self-help maturity check (lead generator)

**Who:** CxO, alone · **Time:** 5 minutes · **Tool:** `/check`

1. Share the link (website, LinkedIn, email signature, events).
2. The CxO answers 9 questions; the result is instant: index, band, bars per foundation, top three first steps.
3. The CxO can book a discovery session; the lead (name, email, organisation, score — *not* the individual answers)
   is sent to the configured webhook.
4. **Follow-up within 2 business days**: reference their weakest foundation in the outreach.

## Stage 2 — Initial discovery (As-Is vs To-Be)

**Who:** Sales Consultant + CxO · **Time:** 30-minute meeting + 15 minutes preparation · **Tool:** `/discovery`

**Before the meeting (15 min)**
1. Tab *Client & research*: enter organisation, website, names. Click **Research website**.
2. Read the profile, the potential AI opportunities and the suggested meeting questions. Pick the 1–2 opportunities to discuss.

**In the meeting (30 min)**

| Minutes | Activity |
|---|---|
| 0–5 | Purpose, the staged approach, confidentiality |
| 5–20 | Tab *As-Is questions*: go through the questions together (“Don't know” is a valid answer) |
| 20–27 | Tab *To-Be & success*: agree target level per foundation; capture ROI, KPIs (baseline → target) and budget |
| 27–30 | Show the score; agree next step (deep-dive proposal) |

**After the meeting**
1. Tab *Report*: **Draft narrative**, review and edit wording where needed, **Print / PDF**.
2. **Save JSON** to the client folder (this is the system of record; the browser copy is a convenience).

## Stage 3 — Deep-dive (As-Is vs To-Be)

**Who:** Business Analyst + Data Scientist (+ Sales Manager for the final report) · **Time:** typically 1–2 weeks · **Tool:** `/deep-dive`

1. *Setup & stakeholders*: engagement details; add 4–8 stakeholders (business owner, IT, data, security, finance,
   operations); tailor questions by industry and untick irrelevant ones.
2. *Interviews*: select the stakeholder, ask the questions (45–60 min each). The BA leads; the DS probes evidence
   (“show me the data dictionary”).
3. *Scores & To-Be*: review scores, **disputed questions** (stakeholders disagree) and low-coverage dimensions; set
   To-Be targets with the sponsor; add analyst notes.
4. *Report*: draft narrative, then with the Sales Manager finalise key findings, SWOT and mini-projects. Print to PDF.
5. Present; agree which mini-projects to start. Save the JSON.

## Quality checklist before any report leaves ERA

- [ ] Coverage ≥ 70 % (otherwise say so explicitly in the report)
- [ ] Every critical-risk dimension has an action or mini-project
- [ ] Narrative reviewed by a human; no claims beyond the evidence
- [ ] Client consent obtained for any use beyond the engagement; trial reports anonymised (see [trials.md](trials.md))
