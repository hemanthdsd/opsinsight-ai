/**
 * Health Controller — GET /api/health
 * Returns system status including database connectivity, AI provider, and demo mode.
 */

import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';

@ApiTags('health')
@Controller('health')
export class HealthController {
  private readonly startTime = Date.now();

  constructor(
    private readonly config: ConfigService,
    private readonly dataSource: DataSource,
  ) {}

  @Get()
  @ApiOperation({ summary: 'System health check' })
  async getHealth(): Promise<{
    status: string;
    version: string;
    uptime: number;
    database: boolean;
    aiProvider: string;
    demoMode: boolean;
    timestamp: string;
    disclaimer: string;
  }> {
    let dbHealthy = false;
    try {
      await this.dataSource.query('SELECT 1');
      dbHealthy = true;
    } catch {
      dbHealthy = false;
    }

    const hasApiKey = !!this.config.get<string>('GEMINI_API_KEY');
    const provider = hasApiKey
      ? this.config.get<string>('AI_PROVIDER', 'gemini')
      : 'demo_fallback';

    return {
      status: dbHealthy ? 'ok' : 'degraded',
      version: '0.1.0',
      uptime: Math.floor((Date.now() - this.startTime) / 1000),
      database: dbHealthy,
      aiProvider: provider,
      demoMode: this.config.get<string>('DEMO_MODE') === 'true',
      timestamp: new Date().toISOString(),
      disclaimer:
        'Independent portfolio prototype. Not affiliated with, commissioned by, or endorsed by Stryker. Synthetic data only.',
    };
  }
}
