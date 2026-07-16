/**
 * Use-Cases Controller — AI use-case portfolio with deterministic scoring.
 *
 * All scoring uses deterministic formulas — no AI involved.
 * Uses fictional assumptions clearly labelled as such.
 */

import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

interface UseCase {
  id: string;
  name: string;
  category: string;
  description: string;
  businessValue: number;
  feasibility: number;
  riskLevel: string;
  timeToValueWeeks: number;
  priorityScore: number;
  status: string;
  assumptions: string[];
}

@ApiTags('use-cases')
@Controller('use-cases')
export class UseCasesController {
  private readonly useCases: UseCase[] = [
    {
      id: 'UC-01',
      name: 'AI-Assisted Deviation Investigation',
      category: 'Quality',
      description: 'Automated evidence gathering, historical case matching, and structured brief generation for deviation investigations.',
      businessValue: 85,
      feasibility: 80,
      riskLevel: 'MEDIUM',
      timeToValueWeeks: 12,
      priorityScore: 0, // Calculated
      status: 'IMPLEMENTED',
      assumptions: [
        'Average investigation reduced from 12 hours to 8 hours',
        '€150/hour fully loaded engineer cost',
        '200 deviations per year across sites',
        'Fictional assumption — not validated',
      ],
    },
    {
      id: 'UC-02',
      name: 'Predictive Maintenance Scheduling',
      category: 'Operations',
      description: 'Use historical maintenance data and sensor readings to predict equipment failures and optimize maintenance schedules.',
      businessValue: 75,
      feasibility: 60,
      riskLevel: 'HIGH',
      timeToValueWeeks: 24,
      priorityScore: 0,
      status: 'PROPOSED',
      assumptions: [
        '15% reduction in unplanned downtime',
        '€5,000 average cost per unplanned downtime event',
        '20 events per year',
        'Fictional assumption — not validated',
      ],
    },
    {
      id: 'UC-03',
      name: 'Supplier Quality Intelligence',
      category: 'Supply Chain',
      description: 'Monitor and analyse supplier quality trends, lot comparison, and early warning signals for material quality issues.',
      businessValue: 70,
      feasibility: 75,
      riskLevel: 'LOW',
      timeToValueWeeks: 8,
      priorityScore: 0,
      status: 'PROPOSED',
      assumptions: [
        'Reduce incoming inspection time by 20%',
        'Earlier detection of lot quality issues (1-2 weeks)',
        'Fictional assumption — not validated',
      ],
    },
    {
      id: 'UC-04',
      name: 'Automated Batch Record Review',
      category: 'Quality',
      description: 'AI-assisted review of batch records for completeness and anomaly detection before human approval.',
      businessValue: 80,
      feasibility: 55,
      riskLevel: 'HIGH',
      timeToValueWeeks: 20,
      priorityScore: 0,
      status: 'UNDER_REVIEW',
      assumptions: [
        '40% reduction in review time per batch record',
        'Must maintain 100% human sign-off',
        'Fictional assumption — not validated',
      ],
    },
    {
      id: 'UC-05',
      name: 'Yield Optimisation Recommendations',
      category: 'Manufacturing',
      description: 'Analyse historical production data to identify parameter combinations that maximise yield for specific product families.',
      businessValue: 90,
      feasibility: 50,
      riskLevel: 'HIGH',
      timeToValueWeeks: 32,
      priorityScore: 0,
      status: 'PROPOSED',
      assumptions: [
        '2-3% yield improvement achievable',
        'Requires extensive process validation',
        'Fictional assumption — not validated',
      ],
    },
    {
      id: 'UC-06',
      name: 'Regulatory Document Drafting',
      category: 'Regulatory',
      description: 'AI-assisted drafting of regulatory submission sections using structured templates and historical submissions.',
      businessValue: 65,
      feasibility: 70,
      riskLevel: 'MEDIUM',
      timeToValueWeeks: 16,
      priorityScore: 0,
      status: 'PROPOSED',
      assumptions: [
        '30% reduction in initial draft time',
        'All output requires SME review and approval',
        'Fictional assumption — not validated',
      ],
    },
    {
      id: 'UC-07',
      name: 'Equipment Performance Analytics',
      category: 'Operations',
      description: 'Real-time OEE tracking, downtime categorisation, and cross-line performance benchmarking.',
      businessValue: 60,
      feasibility: 85,
      riskLevel: 'LOW',
      timeToValueWeeks: 6,
      priorityScore: 0,
      status: 'PROPOSED',
      assumptions: [
        '5% improvement in OEE',
        'Faster root cause identification for downtime',
        'Fictional assumption — not validated',
      ],
    },
    {
      id: 'UC-08',
      name: 'Training Gap Analysis',
      category: 'HR/Quality',
      description: 'Identify training gaps by correlating operator performance metrics with training records and deviation data.',
      businessValue: 45,
      feasibility: 65,
      riskLevel: 'LOW',
      timeToValueWeeks: 10,
      priorityScore: 0,
      status: 'PROPOSED',
      assumptions: [
        'Better targeting of training investment',
        'Requires integration with HR systems',
        'Fictional assumption — not validated',
      ],
    },
  ];

  @Get()
  @ApiOperation({ summary: 'Get all AI use cases with deterministic priority scoring' })
  getUseCases(): UseCase[] {
    return this.useCases.map((uc) => ({
      ...uc,
      priorityScore: this.calculatePriorityScore(uc),
    })).sort((a, b) => b.priorityScore - a.priorityScore);
  }

  @Get('matrix')
  @ApiOperation({ summary: 'Get value vs feasibility matrix data' })
  getMatrix(): { useCases: Array<{ id: string; name: string; x: number; y: number; size: number; color: string }> } {
    return {
      useCases: this.useCases.map((uc) => ({
        id: uc.id,
        name: uc.name,
        x: uc.feasibility,
        y: uc.businessValue,
        size: Math.max(20, 100 - uc.timeToValueWeeks * 2),
        color: uc.riskLevel === 'HIGH' ? '#d32f2f' : uc.riskLevel === 'MEDIUM' ? '#f57c00' : '#2e7d32',
      })),
    };
  }

  /**
   * Deterministic priority score:
   * score = (businessValue * 0.4) + (feasibility * 0.3) + (riskAdjustment * 0.2) + (timeAdjustment * 0.1)
   *
   * Risk: LOW=100, MEDIUM=60, HIGH=30
   * Time: max(0, 100 - timeToValueWeeks * 3)
   */
  private calculatePriorityScore(uc: UseCase): number {
    const riskScore = uc.riskLevel === 'LOW' ? 100 : uc.riskLevel === 'MEDIUM' ? 60 : 30;
    const timeScore = Math.max(0, 100 - uc.timeToValueWeeks * 3);
    return Math.round(
      uc.businessValue * 0.4 + uc.feasibility * 0.3 + riskScore * 0.2 + timeScore * 0.1,
    );
  }
}
