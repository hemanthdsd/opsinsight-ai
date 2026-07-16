/**
 * Review Service — Human review workflow for AI-generated investigation briefs.
 * Human approval is MANDATORY before a brief becomes "reviewed".
 */

import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ReviewDecisionEntity } from '../../database/entities/review-decision.entity';
import { AIAnalysisRunEntity } from '../../database/entities/ai-analysis-run.entity';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class ReviewService {
  private readonly _logger = new Logger(ReviewService.name);

  constructor(
    @InjectRepository(ReviewDecisionEntity)
    private readonly reviewRepo: Repository<ReviewDecisionEntity>,
    @InjectRepository(AIAnalysisRunEntity)
    private readonly analysisRepo: Repository<AIAnalysisRunEntity>,
    private readonly auditService: AuditService,
  ) {}

  async submitReview(params: {
    analysisRunId: string;
    action: string;
    reviewerName: string;
    reason: string;
    revisionNotes?: string;
  }): Promise<Record<string, unknown>> {
    const analysis = await this.analysisRepo.findOne({ where: { id: params.analysisRunId } });
    if (!analysis) {
      throw new NotFoundException(`Analysis ${params.analysisRunId} not found`);
    }

    if (analysis.status !== 'COMPLETED' && analysis.status !== 'REVIEWED') {
      throw new BadRequestException(
        `Cannot review analysis in status "${analysis.status}". Only COMPLETED analyses can be reviewed.`,
      );
    }

    const validActions = ['APPROVED', 'REJECTED', 'REVISION_REQUESTED'];
    if (!validActions.includes(params.action)) {
      throw new BadRequestException(`Invalid review action: ${params.action}`);
    }

    // Save review decision
    const review = this.reviewRepo.create({
      analysisRunId: params.analysisRunId,
      action: params.action,
      reviewerName: params.reviewerName,
      reason: params.reason,
      revisionNotes: params.revisionNotes ?? null,
    });
    const savedReview = await this.reviewRepo.save(review);

    // Update analysis status
    if (params.action === 'APPROVED') {
      analysis.status = 'REVIEWED';
    }
    await this.analysisRepo.save(analysis);

    // Audit event
    const eventType =
      params.action === 'APPROVED'
        ? 'REVIEW_APPROVED'
        : params.action === 'REJECTED'
          ? 'REVIEW_REJECTED'
          : 'REVISION_REQUESTED';

    await this.auditService.logEvent({
      entityType: 'ai_analysis_run',
      entityId: params.analysisRunId,
      eventType,
      userId: params.reviewerName,
      details: params.reason,
      metadata: { action: params.action, revisionNotes: params.revisionNotes },
    });

    return {
      id: savedReview.id,
      analysisRunId: savedReview.analysisRunId,
      action: savedReview.action,
      reviewerName: savedReview.reviewerName,
      reason: savedReview.reason,
      createdAt: savedReview.createdAt,
    };
  }
}
