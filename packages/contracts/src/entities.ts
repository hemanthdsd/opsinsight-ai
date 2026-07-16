/**
 * OpsInsight AI — Shared Entity Interfaces
 *
 * These interfaces define the shape of data entities
 * as they flow between frontend and backend.
 * Database entities in the API extend these with ORM decorators.
 */

import {
  DeviationSeverity,
  DeviationStatus,
  ReviewAction,
  AnalysisStatus,
  DefectCategory,
  QualityTestResult,
  MaintenanceType,
  MaintenanceStatus,
  ProductionRunStatus,
  Shift,
} from './enums';

// ─── Base ───────────────────────────────────────────────────────

export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Reference & Operations ─────────────────────────────────────

export interface Site extends BaseEntity {
  name: string;
  code: string;
  location: string;
  description: string;
}

export interface ProductionLine extends BaseEntity {
  siteId: string;
  name: string;
  code: string;
  processType: string;
  description: string;
  isActive: boolean;
}

export interface Equipment extends BaseEntity {
  productionLineId: string;
  name: string;
  code: string;
  equipmentType: string;
  manufacturer: string;
  installDate: string;
  isActive: boolean;
}

export interface Product extends BaseEntity {
  name: string;
  code: string;
  family: string;
  description: string;
  isActive: boolean;
}

export interface ProcessStep extends BaseEntity {
  name: string;
  sequence: number;
  sourceSystem: string;
  description: string;
  businessOwner: string;
  painPoints: string[];
  currentManualActions: string[];
  proposedAISupport: string[];
  controls: string[];
  kpis: string[];
}

export interface Supplier extends BaseEntity {
  name: string;
  code: string;
  materialType: string;
  qualificationStatus: string;
  location: string;
}

export interface MaterialLot extends BaseEntity {
  supplierId: string;
  lotNumber: string;
  materialType: string;
  receivedDate: string;
  expiryDate: string;
  certificateOfAnalysis: string;
  status: string;
}

export interface WorkOrder extends BaseEntity {
  productId: string;
  productionLineId: string;
  orderNumber: string;
  quantity: number;
  scheduledDate: string;
  status: string;
}

export interface ProductionRun extends BaseEntity {
  workOrderId: string;
  productionLineId: string;
  productId: string;
  materialLotId: string;
  equipmentId: string;
  runNumber: string;
  shift: Shift;
  startTime: string;
  endTime: string;
  operatorId: string;
  partsProduced: number;
  partsAccepted: number;
  partsRejected: number;
  partsReworked: number;
  cycleTimeMinutes: number;
  status: ProductionRunStatus;
}

export interface ProcessMeasurement extends BaseEntity {
  productionRunId: string;
  parameterName: string;
  value: number;
  unit: string;
  lowerLimit: number;
  upperLimit: number;
  isWithinSpec: boolean;
  measuredAt: string;
}

export interface QualityTest extends BaseEntity {
  productionRunId: string;
  testType: string;
  testMethod: string;
  result: QualityTestResult;
  value: number | null;
  unit: string;
  specification: string;
  defectCategory: DefectCategory | null;
  testedAt: string;
  testerId: string;
}

export interface MaintenanceEvent extends BaseEntity {
  equipmentId: string;
  productionLineId: string;
  maintenanceType: MaintenanceType;
  status: MaintenanceStatus;
  scheduledDate: string;
  completedDate: string | null;
  description: string;
  daysOverdue: number | null;
}

// ─── Quality ────────────────────────────────────────────────────

export interface Deviation extends BaseEntity {
  deviationNumber: string;
  title: string;
  description: string;
  severity: DeviationSeverity;
  status: DeviationStatus;
  productionLineId: string;
  productId: string | null;
  reportedBy: string;
  reportedAt: string;
  closedAt: string | null;
  rootCauseSummary: string | null;
  impactSummary: string | null;
}

export interface DeviationLink extends BaseEntity {
  deviationId: string;
  linkedEntityType: string;
  linkedEntityId: string;
  linkType: string;
  description: string | null;
}

export interface CAPAAction extends BaseEntity {
  deviationId: string;
  actionType: string;
  description: string;
  assignee: string;
  dueDate: string;
  completedDate: string | null;
  status: string;
  effectivenessVerified: boolean;
}

// ─── AI & Governance ────────────────────────────────────────────

export interface AIAnalysisRun extends BaseEntity {
  deviationId: string;
  question: string;
  status: AnalysisStatus;
  modelName: string;
  modelVersion: string;
  promptVersion: string;
  provider: string;
  isDemoFallback: boolean;
  totalTokensUsed: number | null;
  latencyMs: number | null;
  confidence: number | null;
  briefJson: string | null;
  errorMessage: string | null;
  requestedBy: string;
}

export interface AIAnalysisEvidence extends BaseEntity {
  analysisRunId: string;
  evidenceType: string;
  sourceTable: string;
  sourceRecordId: string;
  description: string;
  snippet: string | null;
}

export interface AIToolCall extends BaseEntity {
  analysisRunId: string;
  toolName: string;
  inputJson: string;
  outputJson: string | null;
  durationMs: number;
  status: string;
  errorMessage: string | null;
  sequence: number;
}

export interface AIPromptVersion extends BaseEntity {
  promptName: string;
  version: string;
  content: string;
  isActive: boolean;
}

export interface AIModelVersion extends BaseEntity {
  provider: string;
  modelName: string;
  version: string;
  isDefault: boolean;
  configuration: string;
}

export interface AIEvaluationResult extends BaseEntity {
  analysisRunId: string | null;
  scenarioId: string;
  scenarioName: string;
  groundedness: number | null;
  citationValidity: number | null;
  factualConsistency: number | null;
  completeness: number | null;
  factHypothesisSeparation: number | null;
  toolUsageCorrectness: number | null;
  safetyCompliance: boolean | null;
  escalationCorrectness: boolean | null;
  latencyMs: number | null;
  tokenCost: number | null;
  passed: boolean;
  details: string | null;
  buildVersion: string;
}

export interface ReviewDecision extends BaseEntity {
  analysisRunId: string;
  action: ReviewAction;
  reviewerName: string;
  reason: string;
  revisionNotes: string | null;
}

export interface AuditEvent extends BaseEntity {
  entityType: string;
  entityId: string;
  eventType: string;
  userId: string;
  details: string | null;
  metadata: Record<string, unknown> | null;
}

// ─── Portfolio ───────────────────────────────────────────────────

export interface AIUseCase extends BaseEntity {
  title: string;
  problemStatement: string;
  process: string;
  users: string;
  painPointFrequency: string;
  currentEffort: string;
  expectedBenefit: string;
  availableSystems: string;
  dataVolume: string;
  dataQuality: string;
  privacyClassification: string;
  regulatoryImpact: string;
  requiredIntegrations: string;
  humanDecisionImpact: string;
  explainabilityNeed: string;
  validationEffort: string;
  changeManagementComplexity: string;
  owner: string;
  sponsor: string;
  status: string;
}

export interface AIUseCaseScore extends BaseEntity {
  useCaseId: string;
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
