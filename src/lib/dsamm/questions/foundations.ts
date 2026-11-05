import { q } from "./build";
import type { Question } from "../types";

const BOTH = ["self-check", "discovery"] as const;
const DISCOVERY = ["discovery"] as const;

/**
 * Foundation questions. Those tagged for "self-check" are phrased for a CxO answering alone;
 * the rest are asked by a Sales Consultant in the 30-minute discovery meeting.
 */
export const FOUNDATION_QUESTIONS: Question[] = [
  // --- Literacy ---
  q({
    id: "lit-1",
    dimensionId: "literacy",
    stages: [...BOTH],
    text: "How well does your leadership team understand what AI can and cannot do for your business?",
    levels: [
      "Little understanding; AI is mostly hype to us",
      "A few individuals are informed",
      "Leadership shares a basic, common understanding",
      "Leaders can judge AI proposals and their risks",
      "Leaders actively shape AI strategy and challenge vendors",
    ],
  }),
  q({
    id: "lit-2",
    dimensionId: "literacy",
    stages: [...BOTH],
    text: "How are employees using AI tools today?",
    levels: [
      "Not at all, or banned",
      "Ad-hoc, unsanctioned use by individuals",
      "Approved tools with basic guidance",
      "Trained staff using AI in defined workflows",
      "AI use is embedded, measured and continuously improved",
    ],
  }),
  q({
    id: "lit-3",
    dimensionId: "literacy",
    stages: [...DISCOVERY],
    text: "Is there an AI training programme for staff?",
    levels: [
      "No training",
      "Occasional optional sessions",
      "Standard training for some roles",
      "Role-based training for most staff",
      "Ongoing learning paths with measured proficiency",
    ],
  }),
  // --- Data ---
  q({
    id: "data-1",
    dimensionId: "data",
    stages: [...BOTH],
    text: "If you wanted to use your data for AI tomorrow, how easy would it be to get to?",
    help: "Gartner: most AI projects without AI-ready data are abandoned.",
    weight: 1.5,
    levels: [
      "Scattered in spreadsheets and inboxes",
      "In systems, but hard to extract or combine",
      "Mostly centralised, with manual effort to use",
      "Centralised and accessible to approved teams",
      "Governed, documented and available as reusable data products",
    ],
  }),
  q({
    id: "data-2",
    dimensionId: "data",
    stages: [...BOTH],
    text: "How much do you trust the quality of your key business data?",
    levels: [
      "We regularly find major errors",
      "Known quality issues, fixed reactively",
      "Quality checked for some critical data",
      "Quality is measured and owned",
      "Quality is monitored automatically with SLAs",
    ],
  }),
  q({
    id: "data-3",
    dimensionId: "data",
    stages: [...DISCOVERY],
    text: "Does each important data set have a named business owner?",
    levels: [
      "No ownership",
      "IT is assumed to own all data",
      "Owners named for a few data sets",
      "Owners named and accountable for most data",
      "Formal stewardship model, actively run",
    ],
  }),
  q({
    id: "data-ind-retail",
    dimensionId: "data",
    stages: [...DISCOVERY],
    industries: ["retail", "procurement"],
    text: "How consistent is your product / supplier master data across systems?",
    levels: [
      "Different codes in every system",
      "Partly mapped by hand",
      "A master list exists but drifts",
      "Single master maintained with controls",
      "Master data managed as a governed service",
    ],
  }),
  // --- Cyber ---
  q({
    id: "cyber-1",
    dimensionId: "cyber",
    stages: [...BOTH],
    text: "How mature is your organisation's cyber-security practice?",
    levels: [
      "No dedicated security effort",
      "Basic controls (antivirus, passwords)",
      "Documented policies and periodic reviews",
      "Managed programme with monitoring and incident response",
      "Certified (e.g. ISO 27001) and continuously tested",
    ],
  }),
  q({
    id: "cyber-2",
    dimensionId: "cyber",
    stages: [...DISCOVERY],
    text: "Are there controls on what company data can be pasted into external AI tools?",
    levels: [
      "No controls or awareness",
      "Informal guidance only",
      "Written policy, not enforced",
      "Policy enforced with approved tools",
      "Technical controls (DLP) and monitoring in place",
    ],
  }),
  // --- Compliance ---
  q({
    id: "comp-1",
    dimensionId: "compliance",
    stages: [...BOTH],
    text: "How prepared are you to meet privacy and AI regulations for the data you hold?",
    levels: [
      "We are not sure what applies",
      "We know what applies but have gaps",
      "Core privacy obligations are met",
      "Privacy-by-design applied to new initiatives",
      "Audited compliance, including AI-specific rules",
    ],
  }),
  q({
    id: "comp-2",
    dimensionId: "compliance",
    stages: [...DISCOVERY],
    text: "Do you have an AI usage / ethics policy?",
    help: "Reference: NIST AI RMF, ISO/IEC 42001.",
    levels: [
      "No policy",
      "Being discussed",
      "Draft or high-level policy",
      "Approved policy with an accountable owner",
      "Policy embedded in an AI management system with audits",
    ],
  }),
  q({
    id: "comp-ind-health",
    dimensionId: "compliance",
    stages: [...DISCOVERY],
    industries: ["healthcare", "finance", "public-sector"],
    text: "How do you assess sector-specific regulatory risk before automating decisions?",
    levels: [
      "Not assessed",
      "Assessed case by case, informally",
      "Checklist exists for some processes",
      "Formal impact assessment for all automation",
      "Independent review and ongoing monitoring",
    ],
  }),
  // --- Change management ---
  q({
    id: "change-1",
    dimensionId: "change",
    stages: [...BOTH],
    text: "When you introduced a major new system in the past, how well was it adopted?",
    levels: [
      "Poorly; workarounds persist",
      "Partly adopted after long delays",
      "Adopted, with significant effort",
      "Adopted on plan with structured change management",
      "We have a repeatable, measured adoption playbook",
    ],
  }),
  q({
    id: "change-2",
    dimensionId: "change",
    stages: [...DISCOVERY],
    text: "How do staff generally feel about AI changing their work?",
    levels: [
      "Fearful or resistant",
      "Sceptical",
      "Neutral / wait and see",
      "Curious and willing",
      "Actively asking for AI tools",
    ],
  }),
  // --- Strategy ---
  q({
    id: "strat-1",
    dimensionId: "strategy",
    stages: [...BOTH],
    text: "Is there a clear business case for AI in your organisation?",
    weight: 1.5,
    levels: [
      "No — we are exploring because others are",
      "Ideas, but no business case",
      "Use cases identified, value roughly estimated",
      "Prioritised use cases with ROI and an owner",
      "AI is part of the corporate strategy with a funded roadmap",
    ],
  }),
  q({
    id: "strat-2",
    dimensionId: "strategy",
    stages: [...BOTH],
    text: "Who sponsors AI initiatives?",
    levels: [
      "Nobody in particular",
      "An enthusiastic individual",
      "A department head",
      "An executive sponsor with budget",
      "The board / CEO with a governance forum",
    ],
  }),
  q({
    id: "strat-3",
    dimensionId: "strategy",
    stages: [...DISCOVERY],
    text: "How will you measure whether an AI project succeeded?",
    levels: [
      "Not defined",
      "A general sense of 'it helps'",
      "Some KPIs named",
      "KPIs with baselines and targets agreed",
      "Benefits tracked and reported after go-live",
    ],
  }),
];
