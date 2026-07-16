/**
 * Business-Case Controller — ROI calculator with adjustable inputs.
 *
 * ALL NUMBERS ARE FICTIONAL. Clearly labelled as assumptions.
 * Not for production financial planning.
 */

import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';

interface BusinessCaseOutput {
  disclaimer: string;
  inputs: {
    deviationsPerYear: number;
    avgInvestigationHours: number;
    hourlyEngineerCost: number;
    reworkCostPerUnit: number;
    avgReworkedUnitsPerDeviation: number;
    implementationCost: number;
    annualLicenseCost: number;
  };
  currentState: {
    totalInvestigationCost: number;
    totalReworkCost: number;
    totalAnnualCost: number;
  };
  projectedState: {
    investigationTimeReduction: number;
    reworkReduction: number;
    totalInvestigationCost: number;
    totalReworkCost: number;
    totalAnnualCost: number;
  };
  savings: {
    investigationSavings: number;
    reworkSavings: number;
    totalAnnualSavings: number;
    netFirstYearBenefit: number;
    paybackMonths: number;
    threeYearROI: number;
  };
  assumptions: string[];
}

@ApiTags('business-case')
@Controller('business-case')
export class BusinessCaseController {
  @Get()
  @ApiOperation({ summary: 'Calculate business case with adjustable inputs (all fictional)' })
  @ApiQuery({ name: 'deviationsPerYear', required: false })
  @ApiQuery({ name: 'avgInvestigationHours', required: false })
  @ApiQuery({ name: 'hourlyEngineerCost', required: false })
  @ApiQuery({ name: 'investigationTimeReduction', required: false })
  @ApiQuery({ name: 'reworkReduction', required: false })
  calculateBusinessCase(
    @Query('deviationsPerYear') devPerYear?: string,
    @Query('avgInvestigationHours') avgHours?: string,
    @Query('hourlyEngineerCost') hourlyCost?: string,
    @Query('investigationTimeReduction') invReduction?: string,
    @Query('reworkReduction') rwReduction?: string,
  ): BusinessCaseOutput {
    const deviationsPerYear = parseInt(devPerYear || '200', 10);
    const avgInvestigationHours = parseFloat(avgHours || '12');
    const hourlyEngineerCost = parseFloat(hourlyCost || '150');
    const investigationTimeReduction = parseFloat(invReduction || '0.30');
    const reworkReduction = parseFloat(rwReduction || '0.15');
    const reworkCostPerUnit = 85;
    const avgReworkedUnitsPerDeviation = 15;
    const implementationCost = 180000;
    const annualLicenseCost = 48000;

    const currentInvestigationCost = deviationsPerYear * avgInvestigationHours * hourlyEngineerCost;
    const currentReworkCost = deviationsPerYear * avgReworkedUnitsPerDeviation * reworkCostPerUnit;
    const currentTotalCost = currentInvestigationCost + currentReworkCost;

    const projectedInvestigationCost = currentInvestigationCost * (1 - investigationTimeReduction);
    const projectedReworkCost = currentReworkCost * (1 - reworkReduction);
    const projectedTotalCost = projectedInvestigationCost + projectedReworkCost + annualLicenseCost;

    const investigationSavings = currentInvestigationCost - projectedInvestigationCost;
    const reworkSavings = currentReworkCost - projectedReworkCost;
    const totalAnnualSavings = investigationSavings + reworkSavings;
    const netFirstYearBenefit = totalAnnualSavings - implementationCost - annualLicenseCost;
    const paybackMonths = totalAnnualSavings > 0
      ? Math.ceil((implementationCost + annualLicenseCost) / (totalAnnualSavings / 12))
      : 999;
    const threeYearROI = implementationCost > 0
      ? ((totalAnnualSavings * 3 - implementationCost - annualLicenseCost * 3) / (implementationCost + annualLicenseCost * 3)) * 100
      : 0;

    return {
      disclaimer: 'ALL NUMBERS ARE FICTIONAL ASSUMPTIONS. Not for production financial planning. Independent portfolio prototype.',
      inputs: {
        deviationsPerYear,
        avgInvestigationHours,
        hourlyEngineerCost,
        reworkCostPerUnit,
        avgReworkedUnitsPerDeviation,
        implementationCost,
        annualLicenseCost,
      },
      currentState: {
        totalInvestigationCost: Math.round(currentInvestigationCost),
        totalReworkCost: Math.round(currentReworkCost),
        totalAnnualCost: Math.round(currentTotalCost),
      },
      projectedState: {
        investigationTimeReduction,
        reworkReduction,
        totalInvestigationCost: Math.round(projectedInvestigationCost),
        totalReworkCost: Math.round(projectedReworkCost),
        totalAnnualCost: Math.round(projectedTotalCost),
      },
      savings: {
        investigationSavings: Math.round(investigationSavings),
        reworkSavings: Math.round(reworkSavings),
        totalAnnualSavings: Math.round(totalAnnualSavings),
        netFirstYearBenefit: Math.round(netFirstYearBenefit),
        paybackMonths,
        threeYearROI: Math.round(threeYearROI),
      },
      assumptions: [
        'All numbers are fictional estimates for portfolio demonstration purposes',
        `Assumes ${deviationsPerYear} deviations per year (industry average for 2 sites)`,
        `Assumes €${hourlyEngineerCost}/hour fully loaded quality engineer cost`,
        `Assumes ${Math.round(investigationTimeReduction * 100)}% reduction in investigation time`,
        `Assumes ${Math.round(reworkReduction * 100)}% reduction in rework through earlier detection`,
        'Implementation cost includes development, integration, validation, and training',
        'Annual license cost includes AI API usage, hosting, and maintenance',
        'NOT validated against real operational data',
        'Independent portfolio prototype — not for production decision-making',
      ],
    };
  }
}
