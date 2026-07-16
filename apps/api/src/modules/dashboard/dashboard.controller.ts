/**
 * Dashboard Controller — API endpoints for executive and performance dashboards.
 */

import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';

@ApiTags('dashboard')
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('kpi-summary')
  @ApiOperation({ summary: 'Executive KPI summary with optional filters' })
  @ApiQuery({ name: 'dateFrom', required: false })
  @ApiQuery({ name: 'dateTo', required: false })
  @ApiQuery({ name: 'siteId', required: false })
  @ApiQuery({ name: 'lineId', required: false })
  @ApiQuery({ name: 'shift', required: false })
  async getKPISummary(
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
    @Query('siteId') siteId?: string,
    @Query('lineId') lineId?: string,
    @Query('shift') shift?: string,
  ): Promise<Record<string, unknown>> {
    return this.dashboardService.getKPISummary({
      dateFrom,
      dateTo,
      siteId,
      lineId,
      shift,
    });
  }

  @Get('yield-trend')
  @ApiOperation({ summary: 'Daily yield trend data for charts' })
  @ApiQuery({ name: 'dateFrom', required: false })
  @ApiQuery({ name: 'dateTo', required: false })
  @ApiQuery({ name: 'lineId', required: false })
  async getYieldTrend(
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
    @Query('lineId') lineId?: string,
  ): Promise<unknown[]> {
    return this.dashboardService.getYieldTrend({ dateFrom, dateTo, lineId });
  }

  @Get('defect-pareto')
  @ApiOperation({ summary: 'Defect Pareto analysis' })
  @ApiQuery({ name: 'dateFrom', required: false })
  @ApiQuery({ name: 'dateTo', required: false })
  @ApiQuery({ name: 'lineId', required: false })
  async getDefectPareto(
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
    @Query('lineId') lineId?: string,
  ): Promise<unknown[]> {
    return this.dashboardService.getDefectPareto({ dateFrom, dateTo, lineId });
  }
}
