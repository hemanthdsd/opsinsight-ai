/**
 * OpsInsight AI — Investigation Brief Schema
 *
 * Zod schema for validating AI-generated investigation briefs.
 * Every factual statement must contain evidence IDs.
 * Hypotheses must be clearly separated from facts.
 */

import { z } from 'zod';

export const EvidenceReferenceSchema = z.object({
  evidenceId: z.string().min(1),
  sourceTable: z.string().min(1),
  sourceRecordId: z.string().min(1),
  description: z.string().min(1),
});

export const FactSchema = z.object({
  statement: z.string().min(1),
  evidenceIds: z.array(z.string().min(1)).min(1, 'Facts must have at least one evidence reference'),
});

export const HypothesisSchema = z.object({
  statement: z.string().min(1),
  supportingEvidenceIds: z.array(z.string()),
  contradictingEvidenceIds: z.array(z.string()),
  confidence: z.number().min(0).max(1),
});

export const ContributingFactorSchema = z.object({
  factor: z.string().min(1),
  strength: z.enum(['STRONG', 'MODERATE', 'WEAK']),
  evidenceIds: z.array(z.string()),
  explanation: z.string().min(1),
});

export const SimilarCaseSchema = z.object({
  deviationId: z.string().min(1),
  deviationNumber: z.string().optional(),
  similarity: z.number().min(0).max(1),
  relevanceReason: z.string().min(1),
});

export const InvestigationBriefSchema = z.object({
  question: z.string().min(1),
  scope: z.object({
    siteIds: z.array(z.string()),
    lineIds: z.array(z.string()),
    productIds: z.array(z.string()),
    dateFrom: z.string(),
    dateTo: z.string(),
  }),
  issueSummary: z.string().min(1),
  timeline: z.string().min(1),
  affectedRecords: z.object({
    productionRunCount: z.number(),
    workOrderCount: z.number(),
    qualityTestCount: z.number(),
    deviationCount: z.number(),
  }),
  facts: z.array(FactSchema),
  hypotheses: z.array(HypothesisSchema),
  contributingFactors: z.array(ContributingFactorSchema),
  similarCases: z.array(SimilarCaseSchema),
  dataGaps: z.array(z.string()),
  recommendedInvestigationActions: z.array(z.string()),
  prohibitedDecisions: z.array(z.string()).min(1, 'Must list prohibited decisions'),
  confidence: z.number().min(0).max(1),
  limitations: z.array(z.string()),
  evidenceRegistry: z.array(EvidenceReferenceSchema),
  modelVersion: z.string(),
  promptVersion: z.string(),
});

export type InvestigationBrief = z.infer<typeof InvestigationBriefSchema>;
export type Fact = z.infer<typeof FactSchema>;
export type Hypothesis = z.infer<typeof HypothesisSchema>;
export type ContributingFactor = z.infer<typeof ContributingFactorSchema>;
export type SimilarCase = z.infer<typeof SimilarCaseSchema>;
export type EvidenceReference = z.infer<typeof EvidenceReferenceSchema>;
