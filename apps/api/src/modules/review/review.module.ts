/**
 * Review Module — Human review and approval workflow.
 */

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReviewController } from './review.controller';
import { ReviewService } from './review.service';
import { ReviewDecisionEntity } from '../../database/entities/review-decision.entity';
import { AIAnalysisRunEntity } from '../../database/entities/ai-analysis-run.entity';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ReviewDecisionEntity, AIAnalysisRunEntity]),
    AuditModule,
  ],
  controllers: [ReviewController],
  providers: [ReviewService],
})
export class ReviewModule {}
