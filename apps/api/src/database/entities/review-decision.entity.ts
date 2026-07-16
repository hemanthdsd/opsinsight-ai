/**
 * Review Decision Entity — Human review of AI-generated analysis.
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { AIAnalysisRunEntity } from './ai-analysis-run.entity';

@Entity('review_decisions')
@Index(['analysisRunId'])
export class ReviewDecisionEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid')
  analysisRunId!: string;

  @Column({ length: 30 })
  action!: string;

  @Column({ length: 100 })
  reviewerName!: string;

  @Column({ type: 'text' })
  reason!: string;

  @Column({ type: 'text', nullable: true })
  revisionNotes!: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @ManyToOne(() => AIAnalysisRunEntity, (run) => run.reviewDecisions)
  @JoinColumn({ name: 'analysisRunId' })
  analysisRun!: AIAnalysisRunEntity;
}
