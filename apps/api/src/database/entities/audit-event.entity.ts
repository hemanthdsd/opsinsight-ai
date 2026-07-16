/**
 * Audit Event Entity — Immutable log of all system actions.
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('audit_events')
@Index(['entityType', 'entityId'])
@Index(['eventType'])
@Index(['createdAt'])
export class AuditEventEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ length: 100 })
  entityType!: string;

  @Column('uuid')
  entityId!: string;

  @Column({ length: 100 })
  eventType!: string;

  @Column({ length: 100 })
  userId!: string;

  @Column({ type: 'text', nullable: true })
  details!: string | null;

  @Column({ type: 'jsonb', nullable: true })
  metadata!: Record<string, unknown> | null;

  @CreateDateColumn()
  createdAt!: Date;

  /* Audit events are append-only — no updatedAt */
}
