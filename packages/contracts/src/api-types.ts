/**
 * OpsInsight AI — API Request/Response DTOs
 *
 * Shared types for API communication between frontend and backend.
 */

import { ReviewAction, AnalysisStatus, DeviationSeverity, DeviationStatus } from './enums';

// ─── Dashboard ──────────────────────────────────────────────────

export interface DashboardFilters {
  dateFrom?: string;
  dateTo?: string;
  siteId?: string;
  lineId?: string;
  productFamily?: string;
  supplierId?: string;
  shift?: string;
}

export interface KPISummary {
  overallYield: number;
  firstPassYield: number;
  scrapRate: number;
  reworkRate: number;
  avgCycleTimeMinutes: number;
  openDeviations: number;
  highSeverityDeviations: number;
  avgDeviationAgeDays: number;
  topDefectCategories: Array<{ category: string; count: number; percentage: number }>;
  linesWithNegativeTrends: string[];
  analysesAwaitingReview: number;
  estimatedOpportunityValue: number;
  dataFreshnessHours: number;
}

export interface YieldTrendPoint {
  date: string;
  yield: number;
  firstPassYield: number;
  target: number;
  lineId: string;
  lineName: string;
}

export interface CycleTimeTrendPoint {
  date: string;
  avgCycleTime: number;
  target: number;
  lineId: string;
  lineName: string;
}

export interface DefectParetoItem {
  category: string;
  count: number;
  percentage: number;
  cumulativePercentage: number;
}

export interface AnomalyMarker {
  date: string;
  type: string;
  description: string;
  severity: string;
  relatedEntityId: string;
}

// ─── Deviations ─────────────────────────────────────────────────

export interface DeviationListItem {
  id: string;
  deviationNumber: string;
  title: string;
  severity: DeviationSeverity;
  status: DeviationStatus;
  lineName: string;
  productName: string | null;
  reportedAt: string;
  ageDays: number;
  hasAIAnalysis: boolean;
}

export interface DeviationDetail {
  id: string;
  deviationNumber: string;
  title: string;
  description: string;
  severity: DeviationSeverity;
  status: DeviationStatus;
  productionLineId: string;
  lineName: string;
  productId: string | null;
  productName: string | null;
  reportedBy: string;
  reportedAt: string;
  closedAt: string | null;
  rootCauseSummary: string | null;
  impactSummary: string | null;
  linkedRuns: Array<{ id: string; runNumber: string; date: string }>;
  linkedQualityTests: Array<{ id: string; testType: string; result: string; date: string }>;
  linkedMaterialLots: Array<{ id: string; lotNumber: string; supplier: string }>;
  maintenanceEvents: Array<{ id: string; type: string; status: string; date: string }>;
  analyses: Array<{ id: string; status: AnalysisStatus; createdAt: string; confidence: number | null }>;
}

// ─── Investigation ──────────────────────────────────────────────

export interface RequestAnalysisDto {
  deviationId: string;
  question: string;
}

export interface AnalysisRunSummary {
  id: string;
  deviationId: string;
  question: string;
  status: AnalysisStatus;
  modelName: string;
  promptVersion: string;
  isDemoFallback: boolean;
  confidence: number | null;
  latencyMs: number | null;
  createdAt: string;
  reviewAction: ReviewAction | null;
}

export interface SubmitReviewDto {
  analysisRunId: string;
  action: ReviewAction;
  reviewerName: string;
  reason: string;
  revisionNotes?: string;
}

// ─── Audit ──────────────────────────────────────────────────────

export interface AuditEventItem {
  id: string;
  entityType: string;
  entityId: string;
  eventType: string;
  userId: string;
  details: string | null;
  createdAt: string;
}

// ─── Use-Case Portfolio ─────────────────────────────────────────

export interface UseCaseScoreBreakdown {
  businessValue: number;
  feasibility: number;
  dataReadiness: number;
  complianceSuitability: number;
  userAdoption: number;
  strategicAlignment: number;
  deliveryEffort: number;
  totalScore: number;
  recommendation: string;
  redFlags: string[];
  assumptions: string[];
}

// ─── Business Case ──────────────────────────────────────────────

export interface BusinessCaseInputs {
  deviationsPerMonth: number;
  analystHoursPerDeviation: number;
  averageHourlyCost: number;
  evidenceGatheringPercentage: number;
  expectedReduction: number;
  scrapCostPerMonth: number;
  reworkCostPerMonth: number;
  avoidableRepeatPercentage: number;
  implementationCost: number;
  annualOperatingCost: number;
  adoptionRate: number;
  confidenceRange: number;
}

export interface BusinessCaseOutputs {
  annualHoursSaved: number;
  annualLabourValueEstimate: number;
  avoidableScrapReworkEstimate: number;
  totalEstimatedBenefit: number;
  paybackPeriodMonths: number;
  threeYearBenefit: number;
  lowScenario: number;
  baseScenario: number;
  highScenario: number;
}

// ─── Health ─────────────────────────────────────────────────────

export interface HealthStatus {
  status: 'ok' | 'degraded' | 'error';
  version: string;
  uptime: number;
  database: boolean;
  aiProvider: string;
  demoMode: boolean;
  timestamp: string;
}

// ─── Paginated Response ─────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
