/**
 * Audit Controller — Audit trail query endpoints.
 */

import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { AuditService } from './audit.service';

@ApiTags('audit')
@Controller('audit')
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get('recent')
  @ApiOperation({ summary: 'Get recent audit events' })
  @ApiQuery({ name: 'limit', required: false })
  async getRecentEvents(@Query('limit') limit?: string): Promise<unknown[]> {
    return this.auditService.getRecentEvents(limit ? parseInt(limit, 10) : 50);
  }

  @Get(':entityType/:entityId')
  @ApiOperation({ summary: 'Get audit events for a specific entity' })
  async getEntityEvents(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
  ): Promise<unknown[]> {
    return this.auditService.getEventsForEntity(entityType, entityId);
  }
}
