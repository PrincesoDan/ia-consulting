> 🇬🇧 English · 🇪🇸 [Español](architecture.es.md)

# Architecture & Cost

```
Browser (consultant / CxO)                     Serverless functions (Vercel or any Node host)
┌───────────────────────────────┐            ┌──────────────────────────────────────────┐
│ Next.js pages (static)        │  POST      │ /api/research  → scrape public site      │
│ • scoring engine (same code   │──────────▶ │                  (SSRF-guarded)          │
│   as server)                  │            │                → Claude (optional)       │
│ • localStorage + JSON export  │            │ /api/narrative → re-score from answers   │
│ • anonymise before sending    │            │                → Claude (optional)       │
└───────────────────────────────┘            │ /api/lead      → webhook (optional)      │
                                             └──────────────────────────────────────────┘
```

| Decision | Why |
|---|---|
| Static pages + 3 serverless routes | Pay per request; idle cost is zero. |
| No database | Nothing to host, secure or pay for; client data stays with the consultant (JSON files they control). |
| Scoring runs in the browser *and* is recomputed on the server | Instant feedback; the server never trusts a client-sent score. |
| LLM optional with deterministic fallback | The service still works if the API is down, unconfigured or over budget. |
| Lead capture via webhook | Use the CRM/sheet ERA already has (Make, Zapier, Power Automate, Sheets) — no implementation fee. |

## Cost model (indicative)

| Item | Cost driver | Typical |
|---|---|---|
| Hosting (Vercel Hobby/Pro, Netlify, Azure Static Web Apps) | Requests / function time | $0–20 / month for this volume |
| Claude (`claude-opus-5-5`, $4 / $20 per million input/output tokens) | Per research or narrative call | ~10–20k input + ~2–4k output tokens per call ≈ **$0.10–0.20 per call** |
| Webhook automation | Per lead | Free tiers usually sufficient |

A full discovery (1 research + 1–2 narratives) costs well under $1 in AI usage. To lower it further, set a cheaper model in
`src/lib/server/claude.ts`, or disable the LLM with `DSAMM_LLM=off`.

## Security

- **SSRF:** `/api/research` only fetches public http(s) hosts; hostnames are resolved and private/link-local/metadata
  addresses are refused; every redirect hop is re-validated; responses are size- and time-limited.
- **Input validation:** all route bodies are validated with Zod schemas (`src/lib/dsamm/schemas.ts`).
- **Prompt safety:** website content is wrapped as data; the model is instructed to use only that content. Scores are
  never produced by the model.
- **Secrets:** only via environment variables (`.env.example`); `.env*` is git-ignored.
- **Refusals:** server-side fallback is enabled; any LLM failure degrades to the deterministic output with a visible warning.
