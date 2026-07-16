/**
 * CAPA Action Entity — Corrective and Preventive Actions for deviations.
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
import { DeviationEntity } from './deviation.entity';

@Entity('capa_actions')
@Index(['deviationId'])
export class CAPAActionEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid')
  deviationId!: string;

  @Column({ length: 50 })
  actionType!: string;

  @Column({ type: 'text' })
  description!: string;

  @Column({ length: 100 })
  assignee!: string;

  @Column({ type: 'date' })
  dueDate!: string;

  @Column({ type: 'date', nullable: true })
  completedDate!: string | null;

  @Column({ length: 50, default: 'OPEN' })
  status!: string;

  @Column({ default: false })
  effectivenessVerified!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @ManyToOne(() => DeviationEntity, (dev) => dev.capaActions)
  @JoinColumn({ name: 'deviationId' })
  deviation!: DeviationEntity;
}
