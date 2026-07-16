/**
 * AI Tool Call Entity — Records each tool invocation during an analysis.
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

@Entity('ai_tool_calls')
@Index(['analysisRunId'])
export class AIToolCallEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid')
  analysisRunId!: string;

  @Column({ length: 100 })
  toolName!: string;

  @Column({ type: 'jsonb' })
  inputJson!: Record<string, unknown>;

  @Column({ type: 'jsonb', nullable: true })
  outputJson!: Record<string, unknown> | null;

  @Column({ type: 'int' })
  durationMs!: number;

  @Column({ length: 30 })
  status!: string;

  @Column({ type: 'text', nullable: true })
  errorMessage!: string | null;

  @Column({ type: 'int' })
  sequence!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @ManyToOne(() => AIAnalysisRunEntity, (run) => run.toolCalls)
  @JoinColumn({ name: 'analysisRunId' })
  analysisRun!: AIAnalysisRunEntity;
}
