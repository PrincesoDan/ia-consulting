import type { Dimension } from "./types";

/**
 * Stage 1 and Stage 2 readiness foundations (from the ERA brief).
 * Weights are expert defaults: Data and Strategy are weighted up because Gartner-style
 * evidence shows most abandoned AI projects lacked AI-ready data or a clear business case.
 */
export const FOUNDATIONS: Dimension[] = [
  {
    id: "literacy",
    name: "AI Literacy",
    family: "foundation",
    description: "How well leaders and staff understand what AI can and cannot do.",
    weight: 1,
    critical: false,
  },
  {
    id: "data",
    name: "Data",
    family: "foundation",
    description: "Availability, quality, ownership and accessibility of the data AI needs.",
    weight: 1.5,
    critical: true,
  },
  {
    id: "cyber",
    name: "Cyber Security",
    family: "foundation",
    description: "Ability to protect data, models and AI-enabled processes.",
    weight: 1,
    critical: true,
  },
  {
    id: "compliance",
    name: "Compliance",
    family: "foundation",
    description: "Privacy, regulatory and ethical guardrails for using AI.",
    weight: 1,
    critical: true,
  },
  {
    id: "change",
    name: "Change Management",
    family: "foundation",
    description: "Capacity to get people and processes to adopt new ways of working.",
    weight: 1,
    critical: false,
  },
  {
    id: "strategy",
    name: "Strategy",
    family: "foundation",
    description: "A clear business case, sponsorship, budget and measures of success.",
    weight: 1.5,
    critical: true,
  },
];

/** Stage 3 deep-dive architecture dimensions (from the ERA brief). */
export const ARCHITECTURE: Dimension[] = [
  ["governance", "Enterprise / Governance", "Decision rights, policies and oversight for data and AI.", 1.25, true],
  ["business", "Business", "Clarity of processes, use cases and business ownership.", 1.25, false],
  ["arch-data", "Data", "Data quality, lineage, master data and accessibility for ML.", 1.5, true],
  ["aiml", "AI / ML", "Practices and tooling to build, deploy and monitor models.", 1, false],
  ["cloud", "Cloud", "Elastic, cost-managed platforms to run AI workloads.", 0.75, false],
  ["integration", "Integration", "APIs and pipelines to embed AI outputs in business systems.", 1, false],
  ["cybersecurity", "Cybersecurity", "Security of data, models, identities and AI supply chain.", 1, true],
  ["infrastructure", "Infrastructure", "Compute, network and environments for development and production.", 0.75, false],
  ["application", "Application", "Health and modernity of the application landscape AI must plug into.", 0.75, false],
  ["standards", "Technology Standards & Platforms", "Agreed standards and reference platforms.", 0.75, false],
  ["documentation", "Repository & Documentation", "Discoverable, current documentation of systems and data.", 0.75, false],
  ["lifecycle", "Lifecycle & Technical Debt", "Management of system lifecycle and accumulated technical debt.", 0.75, false],
  ["skills", "Capability & Skills", "People with the skills to deliver and run AI solutions.", 1.25, false],
  ["value", "Measurement & Value", "Ability to define, track and realise measurable value.", 1.25, true],
].map(([id, name, description, weight, critical]) => ({
  id: id as string,
  name: name as string,
  family: "architecture" as const,
  description: description as string,
  weight: weight as number,
  critical: critical as boolean,
}));

export const ALL_DIMENSIONS: Dimension[] = [...FOUNDATIONS, ...ARCHITECTURE];

export const LEVEL_NAMES: Record<number, string> = {
  1: "Initial",
  2: "Developing",
  3: "Defined",
  4: "Managed",
  5: "Optimised",
};
