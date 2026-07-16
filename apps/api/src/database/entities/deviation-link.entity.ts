/**
 * Deviation Link Entity — Links deviations to related records.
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

@Entity('deviation_links')
@Index(['deviationId'])
export class DeviationLinkEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid')
  deviationId!: string;

  @Column({ length: 100 })
  linkedEntityType!: string;

  @Column('uuid')
  linkedEntityId!: string;

  @Column({ length: 50, default: 'RELATED' })
  linkType!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @ManyToOne(() => DeviationEntity, (dev) => dev.links)
  @JoinColumn({ name: 'deviationId' })
  deviation!: DeviationEntity;
}
