/**
 * Deviations Controller — Deviation list and detail endpoints.
 */

import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam } from '@nestjs/swagger';
import { DeviationsService } from './deviations.service';

@ApiTags('deviations')
@Controller('deviations')
export class DeviationsController {
  constructor(private readonly deviationsService: DeviationsService) {}

  @Get()
  @ApiOperation({ summary: 'List all deviations' })
  async findAll(): Promise<unknown[]> {
    return this.deviationsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get deviation detail with linked records' })
  @ApiParam({ name: 'id', description: 'Deviation UUID' })
  async findById(@Param('id') id: string): Promise<Record<string, unknown>> {
    return this.deviationsService.findById(id);
  }
}
