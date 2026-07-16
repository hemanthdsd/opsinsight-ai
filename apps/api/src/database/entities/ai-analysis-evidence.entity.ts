/**
 * AI Analysis Evidence Entity — Source records cited in an analysis.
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

@Entity('ai_analysis_evidence')
@Index(['analysisRunId'])
export class AIAnalysisEvidenceEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid')
  analysisRunId!: string;

  @Column({ length: 100 })
  evidenceType!: string;

  @Column({ length: 100 })
  sourceTable!: string;

  @Column('uuid')
  sourceRecordId!: string;

  @Column({ type: 'text' })
  description!: string;

  @Column({ type: 'text', nullable: true })
  snippet!: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @ManyToOne(() => AIAnalysisRunEntity, (run) => run.evidence)
  @JoinColumn({ name: 'analysisRunId' })
  analysisRun!: AIAnalysisRunEntity;
}
