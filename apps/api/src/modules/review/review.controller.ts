/**
 * Review Controller — Human review endpoints.
 */

import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ReviewService } from './review.service';

class SubmitReviewBody {
  analysisRunId!: string;
  action!: string;
  reviewerName!: string;
  reason!: string;
  revisionNotes?: string;
}

@ApiTags('reviews')
@Controller('reviews')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @Post()
  @ApiOperation({ summary: 'Submit human review for an AI analysis' })
  async submitReview(@Body() body: SubmitReviewBody): Promise<Record<string, unknown>> {
    return this.reviewService.submitReview(body);
  }
}
