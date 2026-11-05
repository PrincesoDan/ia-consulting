import { z } from "zod";

const LevelSchema = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]);
const Id = z.string().min(1).max(64);

export const AssessmentInputSchema = z.object({
  stage: z.enum(["self-check", "discovery", "deep-dive"]),
  responses: z.record(Id, z.record(Id, LevelSchema.nullable())).refine((r) => Object.keys(r).length <= 50, "Too many respondents."),
  targets: z.record(Id, LevelSchema).optional(),
  tailoring: z
    .object({ industry: z.string().max(40).optional(), excludedIds: z.array(Id).max(200).optional() })
    .optional(),
});

export type AssessmentInput = z.infer<typeof AssessmentInputSchema>;

export const NarrativeRequestSchema = AssessmentInputSchema.extend({
  context: z.object({
    orgLabel: z.string().max(80),
    industry: z.string().max(40).optional(),
    successMeasures: z.string().max(4000).optional(),
    notes: z.string().max(8000).optional(),
    opportunities: z.array(z.string().max(300)).max(20).optional(),
  }),
});

export const ResearchRequestSchema = z.object({ url: z.string().min(3).max(500) });

export const LeadRequestSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.email().max(200),
  company: z.string().trim().min(1).max(200),
  role: z.string().trim().max(120).optional(),
  consent: z.literal(true),
  overallIndex: z.number().min(0).max(100).nullable(),
  band: z.string().max(40),
});
