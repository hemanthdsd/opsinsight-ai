/**
 * Investigations Controller — AI analysis request and retrieval endpoints.
 */

import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody, ApiParam } from '@nestjs/swagger';
import { InvestigationsService } from './investigations.service';

class RequestAnalysisBody {
  deviationId!: string;
  question!: string;
  requestedBy?: string;
}

@ApiTags('investigations')
@Controller('investigations')
export class InvestigationsController {
  constructor(private readonly investigationsService: InvestigationsService) {}

  @Post('request')
  @ApiOperation({ summary: 'Request AI-assisted investigation for a deviation' })
  @ApiBody({ type: RequestAnalysisBody })
  async requestAnalysis(@Body() body: RequestAnalysisBody): Promise<Record<string, unknown>> {
    return this.investigationsService.requestAnalysis(
      body.deviationId,
      body.question,
      body.requestedBy ?? 'demo-user',
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get analysis run details including brief, tool calls, and evidence' })
  @ApiParam({ name: 'id', description: 'Analysis run UUID' })
  async getAnalysis(@Param('id') id: string): Promise<Record<string, unknown>> {
    return this.investigationsService.getAnalysisById(id);
  }
}
