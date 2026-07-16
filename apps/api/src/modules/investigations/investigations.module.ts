/**
 * Investigations Module — AI-assisted deviation investigation workflow.
 */

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InvestigationsController } from './investigations.controller';
import { InvestigationsService } from './investigations.service';
import { AIAnalysisRunEntity } from '../../database/entities/ai-analysis-run.entity';
import { AIToolCallEntity } from '../../database/entities/ai-tool-call.entity';
import { AIAnalysisEvidenceEntity } from '../../database/entities/ai-analysis-evidence.entity';
import { DeviationEntity } from '../../database/entities/deviation.entity';
import { AuditEventEntity } from '../../database/entities/audit-event.entity';
import { ProductionRunEntity } from '../../database/entities/production-run.entity';
import { QualityTestEntity } from '../../database/entities/quality-test.entity';
import { ProcessMeasurementEntity } from '../../database/entities/process-measurement.entity';
import { MaintenanceEventEntity } from '../../database/entities/maintenance-event.entity';
import { MaterialLotEntity } from '../../database/entities/material-lot.entity';
import { CAPAActionEntity } from '../../database/entities/capa-action.entity';
import { DeviationLinkEntity } from '../../database/entities/deviation-link.entity';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      AIAnalysisRunEntity,
      AIToolCallEntity,
      AIAnalysisEvidenceEntity,
      DeviationEntity,
      AuditEventEntity,
      ProductionRunEntity,
      QualityTestEntity,
      ProcessMeasurementEntity,
      MaintenanceEventEntity,
      MaterialLotEntity,
      CAPAActionEntity,
      DeviationLinkEntity,
    ]),
    AuditModule,
  ],
  controllers: [InvestigationsController],
  providers: [InvestigationsService],
})
export class InvestigationsModule {}
