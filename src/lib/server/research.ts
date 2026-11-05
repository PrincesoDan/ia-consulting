import { z } from "zod";
import { callStructured, isLlmEnabled } from "./claude";
import { scrapeSite, type ExtractedPage } from "./scrape";

const FOUNDATION_IDS = ["literacy", "data", "cyber", "compliance", "change", "strategy"] as const;

export const ResearchSchema = z.object({
  profile: z.object({
    name: z.string(),
    summary: z.string(),
    industry: z.string(),
    offerings: z.array(z.string()),
    aiSignals: z.array(z.string()).describe("Public evidence of data/AI/digital maturity, or its absence."),
  }),
  opportunities: z.array(
    z.object({
      title: z.string(),
      rationale: z.string(),
      impact: z.enum(["low", "medium", "high"]),
      foundations: z.array(z.enum(FOUNDATION_IDS)).describe("Readiness foundations this opportunity depends on most."),
    }),
  ),
  meetingQuestions: z.array(z.string()).describe("Questions the consultant should ask the CxO to validate assumptions."),
});

export type Research = z.infer<typeof ResearchSchema> & {
  sources: string[];
  generatedBy: "claude" | "heuristic";
  warnings: string[];
};

interface Rule {
  pattern: RegExp;
  title: string;
  rationale: string;
  foundations: (typeof FOUNDATION_IDS)[number][];
}

const RULES: Rule[] = [
  { pattern: /customer service|support|contact cent|call cent|helpdesk/i, title: "AI assistant for customer service", rationale: "Customer-facing service is mentioned; triage and draft replies can cut handling time.", foundations: ["data", "change", "compliance"] },
  { pattern: /invoic|accounts payable|billing|payment/i, title: "Automated invoice processing and matching", rationale: "Invoicing appears in the business; document AI can extract and match invoices.", foundations: ["data", "strategy"] },
  { pattern: /procure|supplier|purchas|spend|sourcing/i, title: "Spend classification and supplier analytics", rationale: "Procurement activity suggests value in classifying spend and spotting savings.", foundations: ["data", "strategy"] },
  { pattern: /warehouse|inventory|stock|logistic|freight|supply chain|distribution/i, title: "Demand forecasting and inventory optimisation", rationale: "Physical operations benefit from better forecasts and stock levels.", foundations: ["data", "strategy"] },
  { pattern: /marketing|campaign|brand|content/i, title: "Generative AI for marketing content", rationale: "Marketing activity can be accelerated with governed content generation.", foundations: ["literacy", "compliance"] },
  { pattern: /contract|legal|complian|regulat|policy/i, title: "Contract and document intelligence", rationale: "Document-heavy compliance work suits AI search and summarisation.", foundations: ["compliance", "cyber", "data"] },
  { pattern: /sales|crm|lead|retail|e-?commerce|shop/i, title: "Lead scoring and sales insights", rationale: "Sales data can prioritise leads and personalise offers.", foundations: ["data", "change"] },
  { pattern: /maintenance|equipment|asset|plant|manufactur/i, title: "Predictive maintenance", rationale: "Asset-intensive operations can reduce downtime with predictive models.", foundations: ["data", "strategy"] },
  { pattern: /patient|health|clinic|hospital|care/i, title: "Clinical administration automation", rationale: "Administrative load in care settings can be reduced, with strict privacy controls.", foundations: ["compliance", "cyber", "data"] },
];

const INDUSTRIES: [RegExp, string][] = [
  [/universit|school|student|course|teaching|education/gi, "education"],
  [/procure|sourcing|cost reduction/gi, "procurement"],
  [/retail|shop|e-?commerce/gi, "retail"],
  [/manufactur|plant|factory/gi, "manufacturing"],
  [/health|patient|clinic|hospital/gi, "healthcare"],
  [/bank|insur|financ|lending/gi, "finance"],
  [/council|government|ministry|public sector/gi, "public-sector"],
  [/logistic|freight|transport|shipping/gi, "logistics"],
];

function corpus(pages: ExtractedPage[]): string {
  return pages.map((p) => [p.title, p.description, ...p.headings, p.text].join(" ")).join(" ");
}

/** og:site_name, else the title segment that mentions the domain, else the first segment. */
function hostnameOf(url: string): string {
  // Consultants type bare domains ("acme.co.nz"); the fetched page URL is preferred when available.
  try {
    return new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`).hostname;
  } catch {
    return url;
  }
}

function guessName(home: ExtractedPage | undefined, url: string): string {
  if (home?.siteName) return home.siteName;
  const hostname = hostnameOf(home?.url ?? url);
  const hostLabel = hostname.replace(/^www\./, "").split(".")[0].toLowerCase();
  const segments = (home?.title ?? "").split(/\s[|–—-]\s/).map((s) => s.trim()).filter(Boolean);
  return segments.find((s) => s.toLowerCase().includes(hostLabel)) ?? segments[0] ?? hostname;
}

/** The industry whose keywords appear most often; a single stray mention should not decide it. */
function guessIndustry(text: string): string {
  let best = { industry: "general", hits: 0 };
  for (const [pattern, industry] of INDUSTRIES) {
    const hits = text.match(pattern)?.length ?? 0;
    if (hits > best.hits) best = { industry, hits };
  }
  return best.industry;
}

/** Keyword-based research used when the LLM is off or fails. Transparent and cheap, but shallow. */
export function heuristicResearch(pages: ExtractedPage[], url: string): Research {
  const text = corpus(pages);
  const home = pages[0];
  const name = guessName(home, url);
  const opportunities = RULES.filter((rule) => rule.pattern.test(text)).map((rule) => ({
    title: rule.title,
    rationale: rule.rationale,
    impact: "medium" as const,
    foundations: rule.foundations,
  }));
  if (opportunities.length < 2) {
    opportunities.push({
      title: "Internal knowledge assistant",
      rationale: "Most organisations can start with a governed assistant over their own documents.",
      impact: "medium",
      foundations: ["data", "cyber", "literacy"],
    });
  }
  return {
    profile: {
      name,
      summary: home?.description || home?.headings[0] || "No public description found.",
      industry: guessIndustry(text),
      offerings: (home?.headings ?? []).slice(0, 5),
      aiSignals: /\b(ai|artificial intelligence|machine learning|analytics|data[- ]driven)\b/i.test(text)
        ? ["The website mentions data / AI capabilities."]
        : ["No public mention of data or AI capabilities."],
    },
    opportunities,
    meetingQuestions: [
      "Which business problem would you most like AI to solve in the next 12 months?",
      "How would you measure success — which KPI, what baseline, what budget?",
      "Where does the data for that problem live today and who owns it?",
    ],
    sources: pages.map((p) => p.url),
    generatedBy: "heuristic",
    warnings: [],
  };
}

const SYSTEM = `You are a senior AI-readiness consultant preparing a Sales Consultant for a 30-minute discovery meeting with a CxO.
Use ONLY the supplied public website content. If something is not in the content, say it is unknown instead of guessing.
Opportunities must be concrete, realistic for the organisation's size and sector, and tied to the readiness foundations
(literacy, data, cyber, compliance, change, strategy) they depend on. Write in clear British/New Zealand English.`;

/** Scrape a client's public website and turn it into a discovery briefing. */
export async function researchCompany(url: string): Promise<Research> {
  const pages = await scrapeSite(url);
  const heuristic = heuristicResearch(pages, url);
  if (!isLlmEnabled()) return heuristic;

  const content = pages
    .map((p) => `## ${p.url}\nTitle: ${p.title}\nDescription: ${p.description}\nHeadings: ${p.headings.join(" / ")}\n${p.text}`)
    .join("\n\n");
  try {
    const research = await callStructured(SYSTEM, `<website_content>\n${content}\n</website_content>`, ResearchSchema);
    return { ...research, sources: heuristic.sources, generatedBy: "claude", warnings: [] };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "unknown error";
    return { ...heuristic, warnings: [`AI research unavailable (${message}); showing keyword-based research.`] };
  }
}
