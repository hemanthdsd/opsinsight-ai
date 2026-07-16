/**
 * Maintenance Event Entity — Scheduled and completed maintenance.
 * AM-03 has overdue preventive maintenance in the seeded scenario.
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('maintenance_events')
@Index(['productionLineId'])
@Index(['equipmentId'])
@Index(['status'])
export class MaintenanceEventEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid')
  equipmentId!: string;

  @Column('uuid')
  productionLineId!: string;

  @Column({ length: 50 })
  maintenanceType!: string;

  @Column({ length: 50 })
  status!: string;

  @Column({ type: 'date' })
  scheduledDate!: string;

  @Column({ type: 'date', nullable: true })
  completedDate!: string | null;

  @Column({ type: 'text' })
  description!: string;

  @Column({ type: 'int', nullable: true })
  daysOverdue!: number | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
