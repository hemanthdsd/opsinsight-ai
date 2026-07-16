/**
 * Dashboard Module — Executive KPI summary and trend data.
 */

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { ProductionRunEntity } from '../../database/entities/production-run.entity';
import { QualityTestEntity } from '../../database/entities/quality-test.entity';
import { DeviationEntity } from '../../database/entities/deviation.entity';
import { ProductionLineEntity } from '../../database/entities/production-line.entity';
import { AIAnalysisRunEntity } from '../../database/entities/ai-analysis-run.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProductionRunEntity,
      QualityTestEntity,
      DeviationEntity,
      ProductionLineEntity,
      AIAnalysisRunEntity,
    ]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
