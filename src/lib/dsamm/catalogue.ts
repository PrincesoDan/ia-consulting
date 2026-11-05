import type { MiniProject } from "./types";

export interface CatalogueEntry {
  /** For scores below 2.5: establish the basics. */
  foundation: string;
  /** For scores 2.5–3.5: formalise and scale. */
  improve: string;
  /** For scores 3.5+: optimise and sustain. */
  optimise: string;
  project: Omit<MiniProject, "dimensionIds">;
}

/**
 * Expert-curated actions per dimension. Deterministic on purpose: the LLM may rephrase
 * these for the narrative, but the recommendation itself is traceable to this catalogue.
 */
export const CATALOGUE: Record<string, CatalogueEntry> = {
  literacy: {
    foundation: "Run a 2-hour AI awareness session for the leadership team, covering capabilities, limits and risks.",
    improve: "Introduce role-based AI training and an approved-tools list for staff.",
    optimise: "Set up an internal AI community of practice and measure proficiency.",
    project: { title: "AI literacy bootcamp", goal: "Give leaders and key staff a shared, realistic understanding of AI.", effort: "S", weeks: 3, successMeasure: "≥80% of leaders complete training; pre/post quiz improves by 30%." },
  },
  data: {
    foundation: "Inventory the data needed for the top use case and name a business owner for each source.",
    improve: "Introduce data-quality rules and measurement for the critical data sets.",
    optimise: "Publish governed, documented data products for reuse across AI initiatives.",
    project: { title: "AI-ready data sprint", goal: "Make the data for the #1 use case accessible, owned and quality-checked.", effort: "M", weeks: 6, successMeasure: "Priority data set available in one place with owner and quality score ≥ 90%." },
  },
  cyber: {
    foundation: "Publish guidance on what data may be used with external AI tools.",
    improve: "Add AI tools and data flows to the security review and incident response plan.",
    optimise: "Red-team AI solutions and monitor for data leakage.",
    project: { title: "Secure AI usage baseline", goal: "Stop sensitive data leaking into unsanctioned AI tools.", effort: "S", weeks: 4, successMeasure: "Approved AI tool list and policy live; DLP or logging on key channels." },
  },
  compliance: {
    foundation: "Identify which privacy and sector regulations apply to the planned AI use cases.",
    improve: "Adopt an AI usage policy with an accountable owner and impact-assessment template.",
    optimise: "Align with ISO/IEC 42001 and audit AI systems periodically.",
    project: { title: "AI policy & impact assessment", goal: "Put lightweight, regulation-aware guardrails around AI use.", effort: "S", weeks: 4, successMeasure: "Policy approved; every new AI use case passes an impact assessment." },
  },
  change: {
    foundation: "Appoint change champions and communicate why AI is being introduced and what it means for staff.",
    improve: "Plan adoption with a structured change approach (stakeholder map, training, feedback loop).",
    optimise: "Measure adoption and benefits continuously and feed lessons back into the playbook.",
    project: { title: "AI adoption playbook", goal: "Make the first AI solution actually used by the people it is for.", effort: "M", weeks: 6, successMeasure: "Active-usage rate ≥ 70% of target users after 8 weeks." },
  },
  strategy: {
    foundation: "Agree on one or two business problems AI should solve and appoint an executive sponsor.",
    improve: "Build a prioritised use-case portfolio with ROI estimates, KPIs and budget.",
    optimise: "Integrate AI into corporate strategy with stage-gated, value-based funding.",
    project: { title: "AI use-case & business-case workshop", goal: "Turn AI ambition into a prioritised, funded roadmap.", effort: "S", weeks: 3, successMeasure: "Top 3 use cases with sponsor, KPIs, baseline and budget signed off." },
  },
  governance: {
    foundation: "Set up a small AI steering group with clear decision rights.",
    improve: "Introduce stage gates and an AI risk register aligned to NIST AI RMF.",
    optimise: "Operate an AI management system (ISO/IEC 42001) with periodic audits.",
    project: { title: "AI governance starter kit", goal: "Decide what gets built, by whom, and under which risk controls.", effort: "M", weeks: 5, successMeasure: "Steering group meets monthly; all AI initiatives in a risk register." },
  },
  business: {
    foundation: "Map the target process As-Is and name a business owner for the use case.",
    improve: "Define problem statements and success measures for each use case with business owners.",
    optimise: "Manage AI use cases as a value/feasibility portfolio led by the business.",
    project: { title: "Process discovery for the priority use case", goal: "Know exactly what will change, for whom, and how value is created.", effort: "S", weeks: 3, successMeasure: "As-Is/To-Be process maps and value hypothesis signed off by the owner." },
  },
  "arch-data": {
    foundation: "Catalogue the source systems and data lineage for the priority use case.",
    improve: "Provide a governed analytics platform with access controls for data scientists.",
    optimise: "Introduce versioned datasets / feature store and automated lineage.",
    project: { title: "Data foundation for ML", goal: "Deliver a clean, documented, accessible training data set.", effort: "L", weeks: 8, successMeasure: "Training data set versioned, documented, with lineage and quality checks." },
  },
  aiml: {
    foundation: "Deliver one small, well-scoped pilot with a clear success measure.",
    improve: "Standardise model development, testing and deployment practices.",
    optimise: "Automate MLOps with monitoring, drift detection and retraining.",
    project: { title: "Pilot-to-production path", goal: "Take one model from pilot to monitored production.", effort: "M", weeks: 8, successMeasure: "Model in production with monitoring dashboard and owner." },
  },
  cloud: {
    foundation: "Agree on an approved cloud / AI-service landing zone.",
    improve: "Set budgets, tagging and alerts for AI workloads.",
    optimise: "Run FinOps with unit economics per AI solution.",
    project: { title: "AI landing zone", goal: "Safe, cost-controlled access to cloud AI services.", effort: "M", weeks: 5, successMeasure: "Teams provision approved AI services in < 1 day with budgets and alerts." },
  },
  integration: {
    foundation: "Identify how AI outputs will reach the operational system that needs them.",
    improve: "Expose key systems through documented APIs or an integration platform.",
    optimise: "Move to event-driven integration with end-to-end observability.",
    project: { title: "Integration path for AI outputs", goal: "Embed model outputs into daily workflows instead of side reports.", effort: "M", weeks: 6, successMeasure: "AI output delivered into the target system automatically with monitoring." },
  },
  cybersecurity: {
    foundation: "Review access to the sensitive data AI will use; remove shared accounts.",
    improve: "Add AI-specific threats (prompt injection, leakage) to security reviews.",
    optimise: "Red-team AI systems and monitor them continuously.",
    project: { title: "AI threat assessment", goal: "Understand and mitigate AI-specific security risks before go-live.", effort: "S", weeks: 3, successMeasure: "Threat model and mitigations approved for each AI solution." },
  },
  infrastructure: {
    foundation: "Provide separate development and production environments for data work.",
    improve: "Script infrastructure and enable on-demand scaling for data workloads.",
    optimise: "Fully automate environments with policy checks.",
    project: { title: "Environments for data & AI", goal: "Let teams build safely without risking production.", effort: "M", weeks: 5, successMeasure: "Dev/test/prod environments provisioned by code." },
  },
  application: {
    foundation: "Identify which core applications the AI use case depends on and their constraints.",
    improve: "Evaluate AI features already offered by key vendors.",
    optimise: "Modularise applications and expose capabilities via APIs.",
    project: { title: "Application readiness review", goal: "Know whether core apps can consume AI outputs.", effort: "S", weeks: 3, successMeasure: "Dependency map and vendor AI feature assessment completed." },
  },
  standards: {
    foundation: "Agree on preferred tools for data, BI and AI to avoid sprawl.",
    improve: "Introduce an evaluation process for new tools against standards.",
    optimise: "Run an architecture board that maintains a technology catalogue.",
    project: { title: "AI tooling standards", goal: "One preferred, supported toolset for AI work.", effort: "S", weeks: 3, successMeasure: "Published standards; new tools go through evaluation." },
  },
  documentation: {
    foundation: "Create an inventory of systems and data sources with owners.",
    improve: "Start a business glossary and data catalogue for main data sets.",
    optimise: "Treat documentation as code and update it with each change.",
    project: { title: "System & data inventory", goal: "Make systems and data discoverable.", effort: "S", weeks: 4, successMeasure: "Inventory covers 100% of critical systems with owners." },
  },
  lifecycle: {
    foundation: "List known technical debt and end-of-life systems affecting AI plans.",
    improve: "Prioritise and fund technical-debt reduction alongside AI work.",
    optimise: "Manage lifecycle continuously with a debt budget.",
    project: { title: "Technical-debt triage", goal: "Remove the blockers that would slow AI delivery.", effort: "M", weeks: 4, successMeasure: "Top 10 debt items prioritised with owners and budget." },
  },
  skills: {
    foundation: "Identify the skills an AI project needs and where they will come from.",
    improve: "Combine a delivery partner with an internal upskilling plan.",
    optimise: "Build a strategic workforce plan for data and AI.",
    project: { title: "Capability plan", goal: "Ensure the organisation can deliver and run AI after go-live.", effort: "S", weeks: 3, successMeasure: "Skills matrix and sourcing plan approved; named internal owners." },
  },
  value: {
    foundation: "Measure the baseline for the KPIs the AI project should move.",
    improve: "Track benefits after go-live and report them to the sponsor.",
    optimise: "Fund AI initiatives in stages based on realised value.",
    project: { title: "Value tracking framework", goal: "Prove (or disprove) the ROI of AI initiatives.", effort: "S", weeks: 3, successMeasure: "Baseline, target and benefit-tracking dashboard for each use case." },
  },
};
