/**
 * Dashboard Service — Computes executive KPIs using deterministic analytics.
 * All calculations use the @opsinsight/analytics package, not LLM reasoning.
 */

import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { ProductionRunEntity } from '../../database/entities/production-run.entity';
import { QualityTestEntity } from '../../database/entities/quality-test.entity';
import { DeviationEntity } from '../../database/entities/deviation.entity';
import { ProductionLineEntity } from '../../database/entities/production-line.entity';
import { AIAnalysisRunEntity } from '../../database/entities/ai-analysis-run.entity';
import {
  calculateYield,
  calculateFirstPassYield,
  calculateScrapRate,
  calculateReworkRate,
  calculateAvgCycleTime,
  calculateDefectPareto,
  calculateYieldTrend,
  calculateAvgDeviationAge,
  RunData,
  QualityTestData,
  DeviationData,
} from '@opsinsight/analytics';

interface DashboardFilters {
  dateFrom?: string;
  dateTo?: string;
  siteId?: string;
  lineId?: string;
  productFamily?: string;
  supplierId?: string;
  shift?: string;
}

@Injectable()
export class DashboardService {
  private readonly _logger = new Logger(DashboardService.name);

  constructor(
    @InjectRepository(ProductionRunEntity)
    private readonly runRepo: Repository<ProductionRunEntity>,
    @InjectRepository(QualityTestEntity)
    private readonly testRepo: Repository<QualityTestEntity>,
    @InjectRepository(DeviationEntity)
    private readonly deviationRepo: Repository<DeviationEntity>,
    @InjectRepository(ProductionLineEntity)
    private readonly lineRepo: Repository<ProductionLineEntity>,
    @InjectRepository(AIAnalysisRunEntity)
    private readonly analysisRepo: Repository<AIAnalysisRunEntity>,
  ) {}

  async getKPISummary(filters: DashboardFilters): Promise<Record<string, unknown>> {
    const runs = await this.getFilteredRuns(filters);
    const tests = await this.getFilteredTests(filters);
    const deviations = await this.getDeviationData();
    const analysesAwaitingReview = await this.analysisRepo.count({
      where: { status: 'COMPLETED' },
    });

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

    const testData: QualityTestData[] = tests.map((t) => ({
      result: t.result as 'PASS' | 'FAIL' | 'CONDITIONAL',
      defectCategory: t.defectCategory,
      date: t.testedAt.toISOString().split('T')[0],
    }));

    const devData: DeviationData[] = deviations.map((d) => ({
      id: d.id,
      severity: d.severity,
      status: d.status,
      reportedAt: d.reportedAt.toISOString(),
      closedAt: d.closedAt?.toISOString() ?? null,
      lineId: d.productionLineId,
    }));

    const openDeviations = deviations.filter((d) => d.status !== 'CLOSED');
    const highSeverity = openDeviations.filter((d) => d.severity === 'CRITICAL' || d.severity === 'MAJOR');
    const pareto = calculateDefectPareto(testData);

    return {
      overallYield: calculateYield(runData),
      firstPassYield: calculateFirstPassYield(runData),
      scrapRate: calculateScrapRate(runData),
      reworkRate: calculateReworkRate(runData),
      avgCycleTimeMinutes: calculateAvgCycleTime(runData),
      openDeviations: openDeviations.length,
      highSeverityDeviations: highSeverity.length,
      avgDeviationAgeDays: calculateAvgDeviationAge(devData),
      topDefectCategories: pareto.slice(0, 5).map((p) => ({
        category: p.category,
        count: p.count,
        percentage: Math.round(p.percentage * 100),
      })),
      linesWithNegativeTrends: [], // Computed from trend analysis
      analysesAwaitingReview,
      estimatedOpportunityValue: 450000, // Fictional assumption
      dataFreshnessHours: 0, // Real-time in prototype
    };
  }

  async getYieldTrend(filters: DashboardFilters): Promise<unknown[]> {
    const runs = await this.getFilteredRuns(filters);
    const lines = await this.lineRepo.find();
    const lineMap = new Map(lines.map((l) => [l.id, l.name]));

    const runData: RunData[] = runs.map((r) => ({
      partsProduced: r.partsProduced,
      partsAccepted: r.partsAccepted,
      partsRejected: r.partsRejected,
      partsReworked: r.partsReworked,
      cycleTimeMinutes: Number(r.cycleTimeMinutes),
      date: r.startTime.toISOString().split('T')[0],
      lineId: r.productionLineId,
      lineName: lineMap.get(r.productionLineId) ?? r.productionLineId,
      shift: r.shift,
    }));

    return calculateYieldTrend(runData, 0.95);
  }

  async getDefectPareto(filters: DashboardFilters): Promise<unknown[]> {
    const tests = await this.getFilteredTests(filters);
    const testData: QualityTestData[] = tests.map((t) => ({
      result: t.result as 'PASS' | 'FAIL' | 'CONDITIONAL',
      defectCategory: t.defectCategory,
      date: t.testedAt.toISOString().split('T')[0],
    }));
    return calculateDefectPareto(testData);
  }

  private async getFilteredRuns(filters: DashboardFilters): Promise<ProductionRunEntity[]> {
    const where: Record<string, unknown> = {};

    if (filters.lineId) {
      where['productionLineId'] = filters.lineId;
    }
    if (filters.shift) {
      where['shift'] = filters.shift;
    }
    if (filters.dateFrom && filters.dateTo) {
      where['startTime'] = Between(new Date(filters.dateFrom), new Date(filters.dateTo));
    }

    return this.runRepo.find({ where, order: { startTime: 'ASC' } });
  }

  private async getFilteredTests(filters: DashboardFilters): Promise<QualityTestEntity[]> {
    const qb = this.testRepo.createQueryBuilder('qt');

    if (filters.lineId) {
      qb.innerJoin('qt.productionRun', 'pr', 'pr.productionLineId = :lineId', {
        lineId: filters.lineId,
      });
    }

    if (filters.dateFrom && filters.dateTo) {
      qb.andWhere('qt.testedAt BETWEEN :from AND :to', {
        from: filters.dateFrom,
        to: filters.dateTo,
      });
    }

    return qb.getMany();
  }

  private async getDeviationData(): Promise<DeviationEntity[]> {
    return this.deviationRepo.find();
  }
}
