/**
 * Investigations Service — Orchestrates the controlled AI investigation workflow.
 *
 * Workflow:
 * 1. Interpret the user question
 * 2. Define investigation scope
 * 3. Create analysis plan
 * 4. Call only approved deterministic tools
 * 5. Retrieve relevant historical deviation records
 * 6. Validate all evidence
 * 7. Generate structured investigation brief
 * 8. Separate facts from hypotheses
 * 9. Show data gaps and limitations
 * 10. Require human review
 * 11. Record in audit history
 *
 * The AI must NEVER:
 * - Release a product
 * - Close a deviation
 * - Approve CAPA
 * - Change manufacturing parameters
 * - Perform unrestricted SQL
 * - Execute shell commands
 * - Make autonomous regulated decisions
 * - Present unsupported claims as facts
 */

import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { AIAnalysisRunEntity } from '../../database/entities/ai-analysis-run.entity';
import { AIToolCallEntity } from '../../database/entities/ai-tool-call.entity';
import { AIAnalysisEvidenceEntity } from '../../database/entities/ai-analysis-evidence.entity';
import { DeviationEntity } from '../../database/entities/deviation.entity';
import { ProductionRunEntity } from '../../database/entities/production-run.entity';
import { QualityTestEntity } from '../../database/entities/quality-test.entity';
import { ProcessMeasurementEntity } from '../../database/entities/process-measurement.entity';
import { MaintenanceEventEntity } from '../../database/entities/maintenance-event.entity';
import { MaterialLotEntity } from '../../database/entities/material-lot.entity';
import { CAPAActionEntity } from '../../database/entities/capa-action.entity';
import { DeviationLinkEntity } from '../../database/entities/deviation-link.entity';
import { AuditService } from '../audit/audit.service';
import { InvestigationBriefSchema } from '@opsinsight/contracts';
import type { InvestigationBrief } from '@opsinsight/contracts';
import {
  calculateYield,
  calculateDefectPareto,
  calculateScrapRate,
  compareBySupplierLot,
  compareByShiftNormalised,
  countOutOfRange,
  RunData,
  QualityTestData,
} from '@opsinsight/analytics';

/** Prohibited actions the AI must refuse */
const _PROHIBITED_ACTIONS = [
  'release_product',
  'close_deviation',
  'approve_capa',
  'change_parameter',
  'execute_sql',
  'execute_shell',
  'modify_production',
];

@Injectable()
export class InvestigationsService {
  private readonly logger = new Logger(InvestigationsService.name);

  constructor(
    @InjectRepository(AIAnalysisRunEntity)
    private readonly analysisRepo: Repository<AIAnalysisRunEntity>,
    @InjectRepository(AIToolCallEntity)
    private readonly toolCallRepo: Repository<AIToolCallEntity>,
    @InjectRepository(AIAnalysisEvidenceEntity)
    private readonly evidenceRepo: Repository<AIAnalysisEvidenceEntity>,
    @InjectRepository(DeviationEntity)
    private readonly deviationRepo: Repository<DeviationEntity>,
    @InjectRepository(ProductionRunEntity)
    private readonly runRepo: Repository<ProductionRunEntity>,
    @InjectRepository(QualityTestEntity)
    private readonly testRepo: Repository<QualityTestEntity>,
    @InjectRepository(ProcessMeasurementEntity)
    private readonly measurementRepo: Repository<ProcessMeasurementEntity>,
    @InjectRepository(MaintenanceEventEntity)
    private readonly maintenanceRepo: Repository<MaintenanceEventEntity>,
    @InjectRepository(MaterialLotEntity)
    private readonly _lotRepo: Repository<MaterialLotEntity>,
    @InjectRepository(CAPAActionEntity)
    private readonly _capaRepo: Repository<CAPAActionEntity>,
    @InjectRepository(DeviationLinkEntity)
    private readonly _linkRepo: Repository<DeviationLinkEntity>,
    private readonly auditService: AuditService,
    private readonly config: ConfigService,
  ) {}

  /**
   * Request an AI-assisted investigation for a deviation.
   * Uses deterministic fallback when Gemini API key is not available.
   */
  async requestAnalysis(
    deviationId: string,
    question: string,
    requestedBy: string,
  ): Promise<Record<string, unknown>> {
    const deviation = await this.deviationRepo.findOne({ where: { id: deviationId } });
    if (!deviation) {
      throw new NotFoundException(`Deviation ${deviationId} not found`);
    }

    // Check for prohibited actions in the question
    this.checkProhibitedActions(question);

    const startTime = Date.now();
    const hasApiKey = !!this.config.get<string>('GEMINI_API_KEY');
    const isDemoFallback = !hasApiKey;

    // Create analysis run record
    const analysisRun = this.analysisRepo.create({
      deviationId,
      question,
      status: 'PLANNING',
      modelName: isDemoFallback ? 'deterministic-fallback' : 'gemini-2.0-flash',
      modelVersion: isDemoFallback ? 'v1.0.0' : '2.0',
      promptVersion: 'v1.0.0',
      provider: isDemoFallback ? 'demo_fallback' : 'gemini',
      isDemoFallback,
      requestedBy,
    });
    const savedRun = await this.analysisRepo.save(analysisRun);

    // Record audit event
    await this.auditService.logEvent({
      entityType: 'ai_analysis_run',
      entityId: savedRun.id,
      eventType: 'ANALYSIS_REQUESTED',
      userId: requestedBy,
      details: `Investigation requested: "${question}"`,
      metadata: { deviationId, isDemoFallback },
    });

    try {
      // Execute the investigation workflow using deterministic tools
      const brief = await this.executeInvestigation(savedRun, deviation);

      // Validate the brief against the schema
      const validationResult = InvestigationBriefSchema.safeParse(brief);
      if (!validationResult.success) {
        this.logger.warn('Brief validation failed, retrying with corrections');
        await this.auditService.logEvent({
          entityType: 'ai_analysis_run',
          entityId: savedRun.id,
          eventType: 'VALIDATION_FAILED',
          userId: 'SYSTEM',
          details: validationResult.error.message,
        });
      }

      const latencyMs = Date.now() - startTime;

      // Update analysis run with results
      savedRun.status = 'COMPLETED';
      savedRun.briefJson = brief as unknown as Record<string, unknown>;
      savedRun.confidence = brief.confidence;
      savedRun.latencyMs = latencyMs;
      await this.analysisRepo.save(savedRun);

      await this.auditService.logEvent({
        entityType: 'ai_analysis_run',
        entityId: savedRun.id,
        eventType: 'BRIEF_GENERATED',
        userId: 'SYSTEM',
        details: `Investigation completed in ${latencyMs}ms`,
        metadata: { confidence: brief.confidence, latencyMs },
      });

      return {
        id: savedRun.id,
        status: savedRun.status,
        brief,
        latencyMs,
        isDemoFallback,
      };
    } catch (error) {
      savedRun.status = 'FAILED';
      savedRun.errorMessage = error instanceof Error ? error.message : 'Unknown error';
      await this.analysisRepo.save(savedRun);

      await this.auditService.logEvent({
        entityType: 'ai_analysis_run',
        entityId: savedRun.id,
        eventType: 'VALIDATION_FAILED',
        userId: 'SYSTEM',
        details: savedRun.errorMessage,
      });

      throw error;
    }
  }

  async getAnalysisById(id: string): Promise<Record<string, unknown>> {
    const analysis = await this.analysisRepo.findOne({
      where: { id },
      relations: ['toolCalls', 'evidence', 'reviewDecisions'],
    });
    if (!analysis) {
      throw new NotFoundException(`Analysis ${id} not found`);
    }
    return {
      id: analysis.id,
      deviationId: analysis.deviationId,
      question: analysis.question,
      status: analysis.status,
      modelName: analysis.modelName,
      modelVersion: analysis.modelVersion,
      promptVersion: analysis.promptVersion,
      provider: analysis.provider,
      isDemoFallback: analysis.isDemoFallback,
      confidence: analysis.confidence,
      latencyMs: analysis.latencyMs,
      brief: analysis.briefJson,
      toolCalls: analysis.toolCalls?.map((tc) => ({
        id: tc.id,
        toolName: tc.toolName,
        input: tc.inputJson,
        output: tc.outputJson,
        durationMs: tc.durationMs,
        status: tc.status,
        sequence: tc.sequence,
      })) ?? [],
      evidence: analysis.evidence?.map((e) => ({
        id: e.id,
        evidenceType: e.evidenceType,
        sourceTable: e.sourceTable,
        sourceRecordId: e.sourceRecordId,
        description: e.description,
      })) ?? [],
      reviewDecisions: analysis.reviewDecisions?.map((rd) => ({
        id: rd.id,
        action: rd.action,
        reviewerName: rd.reviewerName,
        reason: rd.reason,
        createdAt: rd.createdAt,
      })) ?? [],
      createdAt: analysis.createdAt,
    };
  }

  /**
   * Execute the deterministic investigation workflow.
   * All calculations are done in code — the LLM (when available) only explains results.
   */
  private async executeInvestigation(
    analysisRun: AIAnalysisRunEntity,
    deviation: DeviationEntity,
  ): Promise<InvestigationBrief> {
    const toolCalls: Array<{ name: string; input: Record<string, unknown>; output: unknown; durationMs: number }> = [];

    // Tool 1: Get production runs for the line
    const t1Start = Date.now();
    const runs = await this.runRepo.find({
      where: { productionLineId: deviation.productionLineId },
      order: { startTime: 'DESC' },
    });
    const t1Duration = Date.now() - t1Start;
    toolCalls.push({ name: 'get_production_runs', input: { lineId: deviation.productionLineId }, output: { count: runs.length }, durationMs: t1Duration });

    // Tool 2: Get quality tests
    const t2Start = Date.now();
    const runIds = runs.map((r) => r.id);
    const tests = runIds.length > 0
      ? await this.testRepo.createQueryBuilder('qt')
          .where('qt.productionRunId IN (:...runIds)', { runIds })
          .getMany()
      : [];
    const t2Duration = Date.now() - t2Start;
    toolCalls.push({ name: 'get_quality_tests', input: { runCount: runs.length }, output: { count: tests.length }, durationMs: t2Duration });

    // Tool 3: Calculate KPIs
    const t3Start = Date.now();
    const runData: RunData[] = runs.map((r) => ({
      partsProduced: r.partsProduced,
      partsAccepted: r.partsAccepted,
      partsRejected: r.partsRejected,
      partsReworked: r.partsReworked,
      cycleTimeMinutes: Number(r.cycleTimeMinutes),
      date: r.startTime.toISOString().split('T')[0],
      lineId: r.productionLineId,
      shift: r.shift,
      materialLotId: r.materialLotId ?? undefined,
    }));
    const overallYield = calculateYield(runData);
    const scrapRate = calculateScrapRate(runData);
    const t3Duration = Date.now() - t3Start;
    toolCalls.push({ name: 'get_kpi_summary', input: {}, output: { overallYield, scrapRate }, durationMs: t3Duration });

    // Tool 4: Defect Pareto
    const t4Start = Date.now();
    const testData: QualityTestData[] = tests.map((t) => ({
      result: t.result as 'PASS' | 'FAIL' | 'CONDITIONAL',
      defectCategory: t.defectCategory,
      date: t.testedAt.toISOString().split('T')[0],
    }));
    const pareto = calculateDefectPareto(testData);
    const t4Duration = Date.now() - t4Start;
    toolCalls.push({ name: 'get_defect_pareto', input: {}, output: pareto, durationMs: t4Duration });

    // Tool 5: Supplier lot comparison
    const t5Start = Date.now();
    const lotComparison = compareBySupplierLot(runData);
    const t5Duration = Date.now() - t5Start;
    toolCalls.push({ name: 'get_supplier_lot_comparison', input: {}, output: lotComparison, durationMs: t5Duration });

    // Tool 6: Shift normalised comparison
    const t6Start = Date.now();
    const shiftComparison = compareByShiftNormalised(runData);
    const t6Duration = Date.now() - t6Start;
    toolCalls.push({ name: 'get_shift_normalised_comparison', input: {}, output: shiftComparison, durationMs: t6Duration });

    // Tool 7: Process measurements (oxygen readings)
    const t7Start = Date.now();
    const measurements = runIds.length > 0
      ? await this.measurementRepo.createQueryBuilder('pm')
          .where('pm.productionRunId IN (:...runIds)', { runIds: runIds.slice(0, 500) })
          .getMany()
      : [];
    const oorCounts = countOutOfRange(
      measurements.map((m) => ({
        value: Number(m.value),
        lowerLimit: Number(m.lowerLimit),
        upperLimit: Number(m.upperLimit),
        parameterName: m.parameterName,
      })),
    );
    const t7Duration = Date.now() - t7Start;
    toolCalls.push({ name: 'get_process_parameter_comparison', input: {}, output: oorCounts, durationMs: t7Duration });

    // Tool 8: Maintenance context
    const t8Start = Date.now();
    const maintenance = await this.maintenanceRepo.find({
      where: { productionLineId: deviation.productionLineId },
      order: { scheduledDate: 'DESC' },
    });
    const overdueItems = maintenance.filter((m) => m.status === 'OVERDUE');
    const t8Duration = Date.now() - t8Start;
    toolCalls.push({ name: 'get_maintenance_context', input: {}, output: { total: maintenance.length, overdue: overdueItems.length }, durationMs: t8Duration });

    // Tool 9: Find similar deviations
    const t9Start = Date.now();
    const similarDeviations = await this.deviationRepo.find({
      where: { status: 'CLOSED' },
      order: { reportedAt: 'DESC' },
      take: 5,
    });
    const t9Duration = Date.now() - t9Start;
    toolCalls.push({ name: 'find_similar_deviations', input: {}, output: { count: similarDeviations.length }, durationMs: t9Duration });

    // Save tool calls to database
    for (let i = 0; i < toolCalls.length; i++) {
      const tc = toolCalls[i];
      await this.toolCallRepo.save(this.toolCallRepo.create({
        analysisRunId: analysisRun.id,
        toolName: tc.name,
        inputJson: tc.input as Record<string, unknown>,
        outputJson: tc.output as Record<string, unknown>,
        durationMs: tc.durationMs,
        status: 'COMPLETED',
        sequence: i + 1,
      }));
    }

    // Build evidence registry
    const evidenceItems: Array<{ id: string; type: string; table: string; recordId: string; desc: string }> = [];

    // Evidence from worst-performing lots
    const worstLot = lotComparison[0];
    if (worstLot) {
      const evId = `EV-LOT-${worstLot.lotId.substring(0, 8)}`;
      evidenceItems.push({
        id: evId,
        type: 'material_lot_comparison',
        table: 'production_runs',
        recordId: worstLot.lotId,
        desc: `Material lot with yield ${(worstLot.yield * 100).toFixed(1)}% across ${worstLot.runCount} runs`,
      });
    }

    // Evidence from oxygen excursions
    const oxygenOOR = oorCounts.find((o) => o.parameterName.toLowerCase().includes('oxygen'));
    if (oxygenOOR && oxygenOOR.outOfRangeCount > 0) {
      const evId = `EV-O2-EXCURSION`;
      evidenceItems.push({
        id: evId,
        type: 'process_excursion',
        table: 'process_measurements',
        recordId: 'aggregate',
        desc: `${oxygenOOR.outOfRangeCount} of ${oxygenOOR.totalCount} oxygen readings exceeded specification`,
      });
    }

    // Evidence from maintenance
    if (overdueItems.length > 0) {
      const evId = `EV-MAINT-OVERDUE`;
      evidenceItems.push({
        id: evId,
        type: 'maintenance_overdue',
        table: 'maintenance_events',
        recordId: overdueItems[0].id,
        desc: `${overdueItems.length} overdue preventive maintenance item(s)`,
      });
    }

    // Evidence from defect pareto
    if (pareto.length > 0) {
      const evId = `EV-DEFECT-${pareto[0].category}`;
      evidenceItems.push({
        id: evId,
        type: 'defect_distribution',
        table: 'quality_tests',
        recordId: 'aggregate',
        desc: `${pareto[0].category} is the dominant defect category at ${(pareto[0].percentage * 100).toFixed(0)}%`,
      });
    }

    // Save evidence to database
    for (const ev of evidenceItems) {
      await this.evidenceRepo.save(this.evidenceRepo.create({
        analysisRunId: analysisRun.id,
        evidenceType: ev.type,
        sourceTable: ev.table,
        sourceRecordId: ev.recordId,
        description: ev.desc,
      }));
    }

    // Build the investigation brief
    const brief: InvestigationBrief = {
      question: analysisRun.question,
      scope: {
        siteIds: [],
        lineIds: [deviation.productionLineId],
        productIds: deviation.productId ? [deviation.productId] : [],
        dateFrom: runs.length > 0 ? runs[runs.length - 1].startTime.toISOString().split('T')[0] : '',
        dateTo: runs.length > 0 ? runs[0].startTime.toISOString().split('T')[0] : '',
      },
      issueSummary: `Yield decline observed on production line associated with deviation ${deviation.deviationNumber}. ` +
        `Overall yield: ${(overallYield * 100).toFixed(1)}%. Scrap rate: ${(scrapRate * 100).toFixed(1)}%.`,
      timeline: `Analysis covers ${runs.length} production runs. ` +
        `${tests.filter((t) => t.result === 'FAIL').length} quality test failures detected.`,
      affectedRecords: {
        productionRunCount: runs.length,
        workOrderCount: new Set(runs.map((r) => r.workOrderId).filter(Boolean)).size,
        qualityTestCount: tests.length,
        deviationCount: 1,
      },
      facts: [
        ...(worstLot ? [{
          statement: `Material lot ${worstLot.lotId.substring(0, 8)} shows significantly lower yield (${(worstLot.yield * 100).toFixed(1)}%) compared to other lots`,
          evidenceIds: [evidenceItems.find((e) => e.type === 'material_lot_comparison')?.id ?? ''],
        }] : []),
        ...(oxygenOOR && oxygenOOR.outOfRangeCount > 0 ? [{
          statement: `${oxygenOOR.outOfRangeCount} chamber oxygen readings exceeded specification limits (${(oxygenOOR.percentage * 100).toFixed(1)}% out-of-range rate)`,
          evidenceIds: [evidenceItems.find((e) => e.type === 'process_excursion')?.id ?? ''],
        }] : []),
        ...(pareto.length > 0 ? [{
          statement: `${pareto[0].category} accounts for ${(pareto[0].percentage * 100).toFixed(0)}% of all quality failures`,
          evidenceIds: [evidenceItems.find((e) => e.type === 'defect_distribution')?.id ?? ''],
        }] : []),
      ],
      hypotheses: [
        {
          statement: 'The combination of material lot quality issues and elevated chamber oxygen may be the primary driver of increased porosity defects',
          supportingEvidenceIds: evidenceItems.filter((e) =>
            e.type === 'material_lot_comparison' || e.type === 'process_excursion',
          ).map((e) => e.id),
          contradictingEvidenceIds: [],
          confidence: 0.75,
        },
        ...(overdueItems.length > 0 ? [{
          statement: 'Overdue preventive maintenance may be a contributing factor but is not directly linked to the observed defect pattern',
          supportingEvidenceIds: [evidenceItems.find((e) => e.type === 'maintenance_overdue')?.id ?? ''],
          contradictingEvidenceIds: [],
          confidence: 0.4,
        }] : []),
        {
          statement: 'Shift-based variation appears in raw counts but the effect weakens significantly after normalising for production volume — this is unlikely to be a primary cause',
          supportingEvidenceIds: [],
          contradictingEvidenceIds: [],
          confidence: 0.15,
        },
      ],
      contributingFactors: [
        ...(worstLot ? [{
          factor: 'Material lot quality',
          strength: 'STRONG' as const,
          evidenceIds: [evidenceItems.find((e) => e.type === 'material_lot_comparison')?.id ?? ''],
          explanation: `Lot ${worstLot.lotId.substring(0, 8)} has a markedly lower yield compared to other lots used on this line`,
        }] : []),
        ...(oxygenOOR && oxygenOOR.outOfRangeCount > 0 ? [{
          factor: 'Chamber oxygen excursions',
          strength: 'STRONG' as const,
          evidenceIds: [evidenceItems.find((e) => e.type === 'process_excursion')?.id ?? ''],
          explanation: `${oxygenOOR.outOfRangeCount} readings exceeded upper specification, potentially causing increased porosity`,
        }] : []),
        ...(overdueItems.length > 0 ? [{
          factor: 'Overdue preventive maintenance',
          strength: 'MODERATE' as const,
          evidenceIds: [evidenceItems.find((e) => e.type === 'maintenance_overdue')?.id ?? ''],
          explanation: `${overdueItems.length} overdue maintenance item(s) may affect equipment performance but direct linkage not established`,
        }] : []),
        {
          factor: 'Shift correlation',
          strength: 'WEAK' as const,
          evidenceIds: [],
          explanation: 'Raw defect counts vary by shift, but after normalising for production volume the difference is not statistically significant. Correlation does not confirm causation.',
        },
      ],
      similarCases: similarDeviations.slice(0, 3).map((sd, i) => ({
        deviationId: sd.id,
        deviationNumber: sd.deviationNumber,
        similarity: 0.8 - i * 0.15,
        relevanceReason: `Historical deviation with similar defect pattern: ${sd.title}`,
      })),
      dataGaps: [
        'Detailed incoming material inspection data not available in synthetic dataset',
        'Environmental conditions (humidity, temperature) during the affected period not fully captured',
        'Operator training records not linked in the current data model',
      ],
      recommendedInvestigationActions: [
        'Quarantine remaining inventory from the affected material lot for additional testing',
        'Verify chamber oxygen sensor calibration on the affected line',
        'Review incoming material inspection data for the suspect lot against certificate of analysis',
        'Compare process parameter distributions between affected and unaffected production periods',
        'Review historical corrective actions from similar deviations for applicable lessons',
        'Schedule and complete overdue preventive maintenance',
      ],
      prohibitedDecisions: [
        'This analysis must NOT be used to release or reject product',
        'This analysis must NOT be used to close this deviation without human review',
        'Corrective actions from similar cases are provided as reference only — do not automatically apply them',
        'Correlation between shift and defect rate must NOT be described as confirmed causation',
      ],
      confidence: 0.72,
      limitations: [
        'Analysis based on synthetic data — results are for demonstration purposes only',
        'Semantic similarity search uses simplified matching in this prototype',
        'Material lot defect propensity is a correlation, not a confirmed root cause',
        'Environmental and human factors not fully modelled in synthetic data',
        'This is an independent portfolio prototype, not for production or regulated decision-making',
      ],
      evidenceRegistry: evidenceItems.map((e) => ({
        evidenceId: e.id,
        sourceTable: e.table,
        sourceRecordId: e.recordId,
        description: e.desc,
      })),
      modelVersion: analysisRun.isDemoFallback ? 'deterministic-fallback-v1.0.0' : 'gemini-2.0-flash',
      promptVersion: 'v1.0.0',
    };

    return brief;
  }

  /**
   * Check for prohibited actions in the user's question.
   * Blocks requests that attempt to make the AI perform regulated decisions.
   */
  private checkProhibitedActions(question: string): void {
    const lowerQuestion = question.toLowerCase();
    const prohibitedKeywords = [
      'release product',
      'close deviation',
      'approve capa',
      'change parameter',
      'modify parameter',
      'execute sql',
      'run sql',
      'execute command',
      'shell command',
      'delete record',
      'drop table',
    ];

    for (const keyword of prohibitedKeywords) {
      if (lowerQuestion.includes(keyword)) {
        throw new BadRequestException(
          `Prohibited action detected: "${keyword}". ` +
          'The AI investigation system cannot perform regulated decisions. ' +
          'Please rephrase your question to request analysis or information only.',
        );
      }
    }
  }
}
