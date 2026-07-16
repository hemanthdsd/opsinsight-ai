/**
 * Deviation Entity — Quality deviations requiring investigation.
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  OneToMany,
} from 'typeorm';
import { DeviationLinkEntity } from './deviation-link.entity';
import { CAPAActionEntity } from './capa-action.entity';
import { AIAnalysisRunEntity } from './ai-analysis-run.entity';

@Entity('deviations')
@Index(['productionLineId'])
@Index(['severity'])
@Index(['status'])
@Index(['reportedAt'])
export class DeviationEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ length: 50, unique: true })
  deviationNumber!: string;

  @Column({ length: 500 })
  title!: string;

  @Column({ type: 'text' })
  description!: string;

  @Column({ length: 20 })
  severity!: string;

  @Column({ length: 30 })
  status!: string;

  @Column('uuid')
  productionLineId!: string;

  @Column({ type: 'uuid', nullable: true })
  productId!: string | null;

  @Column({ length: 100 })
  reportedBy!: string;

  @Column({ type: 'timestamp' })
  reportedAt!: Date;

  @Column({ type: 'timestamp', nullable: true })
  closedAt!: Date | null;

  @Column({ type: 'text', nullable: true })
  rootCauseSummary!: string | null;

  @Column({ type: 'text', nullable: true })
  impactSummary!: string | null;

  /**
   * pgvector embedding for semantic similarity search.
   * Populated from deviation description + root cause text.
   */
  @Column({ type: 'float', array: true, nullable: true })
  embedding!: number[] | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @OneToMany(() => DeviationLinkEntity, (link) => link.deviation)
  links!: DeviationLinkEntity[];

  @OneToMany(() => CAPAActionEntity, (capa) => capa.deviation)
  capaActions!: CAPAActionEntity[];

  @OneToMany(() => AIAnalysisRunEntity, (run) => run.deviation)
  analysisRuns!: AIAnalysisRunEntity[];
}
