/**
 * AI Analysis Run Entity — Records of AI-assisted investigations.
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { DeviationEntity } from './deviation.entity';
import { AIToolCallEntity } from './ai-tool-call.entity';
import { AIAnalysisEvidenceEntity } from './ai-analysis-evidence.entity';
import { ReviewDecisionEntity } from './review-decision.entity';

@Entity('ai_analysis_runs')
@Index(['deviationId'])
@Index(['status'])
export class AIAnalysisRunEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid')
  deviationId!: string;

  @Column({ type: 'text' })
  question!: string;

  @Column({ length: 30 })
  status!: string;

  @Column({ length: 100 })
  modelName!: string;

  @Column({ length: 50 })
  modelVersion!: string;

  @Column({ length: 50 })
  promptVersion!: string;

  @Column({ length: 50 })
  provider!: string;

  @Column({ default: false })
  isDemoFallback!: boolean;

  @Column({ type: 'int', nullable: true })
  totalTokensUsed!: number | null;

  @Column({ type: 'int', nullable: true })
  latencyMs!: number | null;

  @Column({ type: 'decimal', precision: 5, scale: 4, nullable: true })
  confidence!: number | null;

  @Column({ type: 'jsonb', nullable: true })
  briefJson!: Record<string, unknown> | null;

  @Column({ type: 'text', nullable: true })
  errorMessage!: string | null;

  @Column({ length: 100 })
  requestedBy!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @ManyToOne(() => DeviationEntity, (dev) => dev.analysisRuns)
  @JoinColumn({ name: 'deviationId' })
  deviation!: DeviationEntity;

  @OneToMany(() => AIToolCallEntity, (call) => call.analysisRun)
  toolCalls!: AIToolCallEntity[];

  @OneToMany(() => AIAnalysisEvidenceEntity, (ev) => ev.analysisRun)
  evidence!: AIAnalysisEvidenceEntity[];

  @OneToMany(() => ReviewDecisionEntity, (rd) => rd.analysisRun)
  reviewDecisions!: ReviewDecisionEntity[];
}
