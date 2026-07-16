/**
 * Deviations Module — Deviation management and detail views.
 */

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DeviationsController } from './deviations.controller';
import { DeviationsService } from './deviations.service';
import { DeviationEntity } from '../../database/entities/deviation.entity';
import { DeviationLinkEntity } from '../../database/entities/deviation-link.entity';
import { CAPAActionEntity } from '../../database/entities/capa-action.entity';
import { ProductionRunEntity } from '../../database/entities/production-run.entity';
import { QualityTestEntity } from '../../database/entities/quality-test.entity';
import { MaintenanceEventEntity } from '../../database/entities/maintenance-event.entity';
import { MaterialLotEntity } from '../../database/entities/material-lot.entity';
import { ProductionLineEntity } from '../../database/entities/production-line.entity';
import { AIAnalysisRunEntity } from '../../database/entities/ai-analysis-run.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      DeviationEntity,
      DeviationLinkEntity,
      CAPAActionEntity,
      ProductionRunEntity,
      QualityTestEntity,
      MaintenanceEventEntity,
      MaterialLotEntity,
      ProductionLineEntity,
      AIAnalysisRunEntity,
    ]),
  ],
  controllers: [DeviationsController],
  providers: [DeviationsService],
  exports: [DeviationsService],
})
export class DeviationsModule {}
