/**
 * Deviations Service — Deviation queries and detail assembly.
 */

import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DeviationEntity } from '../../database/entities/deviation.entity';
import { DeviationLinkEntity } from '../../database/entities/deviation-link.entity';
import { CAPAActionEntity } from '../../database/entities/capa-action.entity';
import { ProductionRunEntity } from '../../database/entities/production-run.entity';
import { QualityTestEntity } from '../../database/entities/quality-test.entity';
import { MaintenanceEventEntity } from '../../database/entities/maintenance-event.entity';
import { MaterialLotEntity } from '../../database/entities/material-lot.entity';
import { ProductionLineEntity } from '../../database/entities/production-line.entity';
import { AIAnalysisRunEntity } from '../../database/entities/ai-analysis-run.entity';


@Injectable()
export class DeviationsService {
  private readonly _logger = new Logger(DeviationsService.name);

  constructor(
    @InjectRepository(DeviationEntity)
    private readonly deviationRepo: Repository<DeviationEntity>,
    @InjectRepository(DeviationLinkEntity)
    private readonly linkRepo: Repository<DeviationLinkEntity>,
    @InjectRepository(CAPAActionEntity)
    private readonly capaRepo: Repository<CAPAActionEntity>,
    @InjectRepository(ProductionRunEntity)
    private readonly runRepo: Repository<ProductionRunEntity>,
    @InjectRepository(QualityTestEntity)
    private readonly testRepo: Repository<QualityTestEntity>,
    @InjectRepository(MaintenanceEventEntity)
    private readonly maintenanceRepo: Repository<MaintenanceEventEntity>,
    @InjectRepository(MaterialLotEntity)
    private readonly lotRepo: Repository<MaterialLotEntity>,
    @InjectRepository(ProductionLineEntity)
    private readonly lineRepo: Repository<ProductionLineEntity>,
    @InjectRepository(AIAnalysisRunEntity)
    private readonly analysisRepo: Repository<AIAnalysisRunEntity>,
  ) {}

  async findAll(): Promise<unknown[]> {
    const deviations = await this.deviationRepo.find({
      order: { reportedAt: 'DESC' },
    });

    const lines = await this.lineRepo.find();
    const lineMap = new Map(lines.map((l) => [l.id, l.name]));

    const analyses = await this.analysisRepo.find();
    const analysisMap = new Map<string, boolean>();
    for (const a of analyses) {
      analysisMap.set(a.deviationId, true);
    }

    return deviations.map((d) => {
      const reportedDate = new Date(d.reportedAt);
      const ageDays = d.closedAt
        ? Math.floor((new Date(d.closedAt).getTime() - reportedDate.getTime()) / 86400000)
        : Math.floor((Date.now() - reportedDate.getTime()) / 86400000);

      return {
        id: d.id,
        deviationNumber: d.deviationNumber,
        title: d.title,
        severity: d.severity,
        status: d.status,
        lineName: lineMap.get(d.productionLineId) ?? 'Unknown',
        productName: null,
        reportedAt: d.reportedAt,
        ageDays,
        hasAIAnalysis: analysisMap.has(d.id),
      };
    });
  }

  async findById(id: string): Promise<Record<string, unknown>> {
    const deviation = await this.deviationRepo.findOne({ where: { id } });
    if (!deviation) {
      throw new NotFoundException(`Deviation ${id} not found`);
    }

    const line = await this.lineRepo.findOne({ where: { id: deviation.productionLineId } });
    const links = await this.linkRepo.find({ where: { deviationId: id } });
    const capaActions = await this.capaRepo.find({ where: { deviationId: id } });
    const analyses = await this.analysisRepo.find({
      where: { deviationId: id },
      order: { createdAt: 'DESC' },
    });

    // Get linked production runs
    const runLinks = links.filter((l) => l.linkedEntityType === 'production_run');
    const runIds = runLinks.map((l) => l.linkedEntityId);
    const linkedRuns = runIds.length > 0
      ? await this.runRepo.findByIds(runIds)
      : [];

    // Get linked quality tests
    const testLinks = links.filter((l) => l.linkedEntityType === 'quality_test');
    const testIds = testLinks.map((l) => l.linkedEntityId);
    const linkedTests = testIds.length > 0
      ? await this.testRepo.findByIds(testIds)
      : [];

    // Get linked material lots
    const lotLinks = links.filter((l) => l.linkedEntityType === 'material_lot');
    const lotIds = lotLinks.map((l) => l.linkedEntityId);
    const linkedLots = lotIds.length > 0
      ? await this.lotRepo.findByIds(lotIds)
      : [];

    // Get maintenance events for the production line
    const maintenanceEvents = await this.maintenanceRepo.find({
      where: { productionLineId: deviation.productionLineId },
      order: { scheduledDate: 'DESC' },
      take: 10,
    });

    return {
      id: deviation.id,
      deviationNumber: deviation.deviationNumber,
      title: deviation.title,
      description: deviation.description,
      severity: deviation.severity,
      status: deviation.status,
      productionLineId: deviation.productionLineId,
      lineName: line?.name ?? 'Unknown',
      productId: deviation.productId,
      reportedBy: deviation.reportedBy,
      reportedAt: deviation.reportedAt,
      closedAt: deviation.closedAt,
      rootCauseSummary: deviation.rootCauseSummary,
      impactSummary: deviation.impactSummary,
      linkedRuns: linkedRuns.map((r) => ({
        id: r.id,
        runNumber: r.runNumber,
        date: r.startTime,
      })),
      linkedQualityTests: linkedTests.map((t) => ({
        id: t.id,
        testType: t.testType,
        result: t.result,
        date: t.testedAt,
      })),
      linkedMaterialLots: linkedLots.map((l) => ({
        id: l.id,
        lotNumber: l.lotNumber,
        supplier: 'N/A',
      })),
      maintenanceEvents: maintenanceEvents.map((m) => ({
        id: m.id,
        type: m.maintenanceType,
        status: m.status,
        date: m.scheduledDate,
        daysOverdue: m.daysOverdue,
      })),
      capaActions: capaActions.map((c) => ({
        id: c.id,
        actionType: c.actionType,
        description: c.description,
        status: c.status,
      })),
      analyses: analyses.map((a) => ({
        id: a.id,
        status: a.status,
        createdAt: a.createdAt,
        confidence: a.confidence,
        isDemoFallback: a.isDemoFallback,
      })),
    };
  }
}
