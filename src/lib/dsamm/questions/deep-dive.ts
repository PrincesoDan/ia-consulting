import { q } from "./build";
import type { Question } from "../types";

type Labels = [string, string, string, string, string];
type Row = [id: string, text: string, levels: Labels, opts?: { help?: string; weight?: number; industries?: string[] }];

/**
 * Deep-dive interview questions, grouped by architecture dimension.
 * Asked by a Business Analyst and a Data Scientist to several stakeholders.
 */
const BANK: Record<string, Row[]> = {
  governance: [
    ["gov-1", "Who decides which AI initiatives go ahead, and how?", [
      "No defined process", "Decided by whoever has budget", "Steering group reviews major initiatives",
      "Portfolio process with criteria and risk review", "Enterprise AI governance board with stage gates"]],
    ["gov-2", "How are AI risks (bias, errors, misuse) identified and owned?", [
      "Not considered", "Raised informally when problems occur", "Risk register includes some AI risks",
      "AI risk assessment required before deployment", "Continuous AI risk management aligned to NIST AI RMF / ISO 42001"],
      { help: "NIST AI RMF 'Govern' function." }],
    ["gov-3", "Are data and AI policies documented and enforced?", [
      "None", "Exist but unknown to most", "Documented and communicated",
      "Enforced with exceptions tracked", "Audited and improved regularly"]],
  ],
  business: [
    ["bus-1", "How well documented are the business processes AI would change?", [
      "Undocumented, tribal knowledge", "Partially documented", "Key processes mapped",
      "Processes mapped with metrics", "Process mining / continuous improvement in place"]],
    ["bus-2", "How clearly are AI use cases tied to business pain points?", [
      "Technology looking for a problem", "Vague link to pain points", "Pain points identified for some use cases",
      "Each use case has a business owner and problem statement", "Use cases prioritised in a value/feasibility portfolio"]],
    ["bus-3", "How involved are business owners in AI delivery?", [
      "Not involved", "Consulted at the start only", "Involved at key milestones",
      "Embedded in the delivery team", "Business leads delivery with technical support"]],
  ],
  "arch-data": [
    ["ad-1", "Can you trace where key data comes from and how it is transformed (lineage)?", [
      "No", "Only by asking people", "Documented for a few flows", "Tooling covers most critical flows", "Automated end-to-end lineage"]],
    ["ad-2", "How is data made available to analysts and data scientists?", [
      "Ad-hoc extracts on request", "Shared drives / exports", "Data warehouse for reporting",
      "Self-service platform with access controls", "Governed data products / feature store"],
      { weight: 1.5 }],
    ["ad-3", "Is there enough historical, labelled data for the priority use cases?", [
      "Unknown", "Probably not", "Some, needs significant preparation", "Yes, with known gaps", "Yes, curated and versioned"]],
    ["ad-ind-proc", "How complete is spend / procurement data (categories, suppliers, contracts)?", [
      "Mostly missing", "Captured but uncategorised", "Partly categorised", "Categorised with a taxonomy", "Enriched, classified and continuously maintained"],
      { industries: ["procurement", "retail", "manufacturing"] }],
  ],
  aiml: [
    ["ai-1", "What AI/ML has the organisation already delivered?", [
      "Nothing", "Experiments / proofs of concept", "One or two solutions in production",
      "Several production solutions with owners", "AI is a routine capability across the business"]],
    ["ai-2", "How are models monitored after go-live?", [
      "Not monitored", "Manually, when someone complains", "Periodic manual checks",
      "Automated performance and drift monitoring", "MLOps with retraining pipelines and alerts"]],
    ["ai-3", "Is there a standard way to build, test and deploy models (MLOps)?", [
      "No", "Each project does it differently", "Some shared practices", "Standard pipeline for most projects", "Fully automated, reusable MLOps platform"]],
  ],
  cloud: [
    ["cl-1", "What is your cloud adoption level?", [
      "On-premise only", "A few SaaS tools", "Hybrid with some workloads in cloud", "Cloud-first for new workloads", "Cloud-native with FinOps"]],
    ["cl-2", "How are cloud costs controlled?", [
      "Not tracked", "Reviewed when the bill surprises", "Monthly reviews", "Budgets and alerts per team", "FinOps practice with unit economics"]],
    ["cl-3", "Can you provision AI services (LLM APIs, GPUs) quickly and safely?", [
      "Not possible", "Only via lengthy exceptions", "Possible with manual approvals", "Approved catalogue with guardrails", "Self-service with policy-as-code"]],
  ],
  integration: [
    ["int-1", "How do systems exchange data today?", [
      "Manual re-keying / spreadsheets", "File transfers and scripts", "Point-to-point integrations",
      "Integration platform / APIs for key systems", "Event-driven, API-first architecture"]],
    ["int-2", "Could an AI output (e.g. a prediction) be fed back into the operational system that needs it?", [
      "No", "Only manually", "With custom development", "Via existing APIs", "Standard pattern already used"]],
    ["int-3", "How are integrations monitored?", [
      "Not monitored", "Failures found by users", "Basic logs", "Alerting on key flows", "Full observability with SLAs"]],
  ],
  cybersecurity: [
    ["sec-1", "How is access to sensitive data controlled?", [
      "Shared accounts / open access", "Some role restrictions", "Role-based access for key systems",
      "Least-privilege with periodic reviews", "Zero-trust with automated access governance"]],
    ["sec-2", "Have AI-specific threats (prompt injection, data leakage, model theft) been assessed?", [
      "Unknown concept", "Aware, not assessed", "Assessed for one solution", "Part of the security review for all AI", "Red-teamed and monitored"]],
    ["sec-3", "How mature is incident response?", [
      "None", "Ad-hoc", "Documented plan", "Tested plan with on-call", "Regular exercises and continuous improvement"]],
  ],
  infrastructure: [
    ["inf-1", "Are separate development, test and production environments available?", [
      "No", "Production only plus laptops", "Dev and prod", "Dev, test and prod for most systems", "Automated, reproducible environments"]],
    ["inf-2", "How scalable is your compute for data workloads?", [
      "Fixed, often saturated", "Scaled manually with delays", "Some headroom", "Scales on demand for key workloads", "Elastic and cost-optimised"]],
    ["inf-3", "How is infrastructure provisioned?", [
      "Manually, undocumented", "Manually, documented", "Partially scripted", "Infrastructure as code for most", "Fully automated with policy checks"]],
  ],
  application: [
    ["app-1", "How modern is the core application landscape?", [
      "Mostly legacy, unsupported", "Legacy with vendor support", "Mixed", "Mostly modern, supported", "Modern, modular, API-enabled"]],
    ["app-2", "How easy is it to change core applications?", [
      "Almost impossible", "Slow and risky", "Possible with planning", "Regular release cycle", "Continuous delivery"]],
    ["app-3", "Do key vendors offer AI features you could switch on?", [
      "Unknown", "No", "Some, not evaluated", "Evaluated with a plan", "In use and governed"]],
  ],
  standards: [
    ["std-1", "Are there agreed technology standards and reference platforms?", [
      "None", "Informal preferences", "Documented for some areas", "Documented and followed", "Maintained by an architecture board"]],
    ["std-2", "How are new tools (including AI tools) approved?", [
      "Anyone can buy anything", "IT approves on request", "Light evaluation process", "Formal evaluation against standards", "Managed catalogue with lifecycle"]],
    ["std-3", "How many overlapping tools exist for the same purpose (e.g. BI, data)?", [
      "Many, unknown", "Several, known", "A few, being rationalised", "One preferred per purpose", "Rationalised and monitored"]],
  ],
  documentation: [
    ["doc-1", "Is there a current inventory of systems and data sources?", [
      "No", "Outdated spreadsheet", "Partial and maintained", "Complete for critical systems", "Complete and automatically refreshed"]],
    ["doc-2", "Is there a data catalogue / business glossary?", [
      "No", "Definitions vary by team", "Glossary for key terms", "Catalogue for main data sets", "Catalogue integrated with lineage and ownership"]],
    ["doc-3", "Where is technical knowledge kept?", [
      "In people's heads", "Scattered documents", "Central wiki, partially current", "Maintained repository with owners", "Docs-as-code, reviewed with each change"]],
  ],
  lifecycle: [
    ["lc-1", "How is technical debt tracked?", [
      "Not tracked", "Known anecdotally", "Listed for some systems", "Tracked and prioritised", "Budgeted reduction programme"]],
    ["lc-2", "Are system end-of-life dates known and planned for?", [
      "No", "For a few systems", "For most critical systems", "Roadmap with funding", "Continuous lifecycle management"]],
    ["lc-3", "How much IT effort goes to 'keeping the lights on' vs new capability?", [
      ">90% run", "~80% run", "~70% run", "~60% run", "<50% run"]],
  ],
  skills: [
    ["sk-1", "What data / AI skills exist in-house?", [
      "None", "A few self-taught enthusiasts", "Analysts and BI developers", "Data engineers and data scientists", "Full multidisciplinary AI team"]],
    ["sk-2", "How do you fill skill gaps?", [
      "We don't", "Ad-hoc contractors", "Preferred partners", "Partners plus internal upskilling plan", "Strategic workforce plan for data/AI"]],
    ["sk-3", "Can the organisation operate an AI solution after the vendor leaves?", [
      "No", "Unlikely", "With significant support", "Yes, with documentation and training", "Yes, routinely"]],
  ],
  value: [
    ["val-1", "Are baselines measured before projects start?", [
      "Never", "Rarely", "For major projects", "For most projects", "Always, with a standard method"],
      { weight: 1.25 }],
    ["val-2", "Are benefits tracked after go-live?", [
      "Never", "Anecdotally", "For some projects", "Formally for most projects", "Benefits realisation is managed and reported"]],
    ["val-3", "Is the AI budget agreed and linked to expected ROI?", [
      "No budget", "Budget, no ROI link", "Budget with rough ROI", "Budget tied to KPIs and ROI", "Stage-gated funding by realised value"]],
  ],
};

export const DEEP_DIVE_QUESTIONS: Question[] = Object.entries(BANK).flatMap(([dimensionId, rows]) =>
  rows.map(([id, text, levels, opts]) =>
    q({ id, dimensionId, stages: ["deep-dive"], text, levels, ...opts }),
  ),
);
