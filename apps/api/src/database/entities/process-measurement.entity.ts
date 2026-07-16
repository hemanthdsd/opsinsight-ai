/**
 * Process Measurement Entity — Sensor/parameter readings during production.
 * Oxygen readings on AM-03 will show excursions in the seeded scenario.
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
import { ProductionRunEntity } from './production-run.entity';

@Entity('process_measurements')
@Index(['productionRunId'])
@Index(['parameterName'])
export class ProcessMeasurementEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid')
  productionRunId!: string;

  @Column({ length: 100 })
  parameterName!: string;

  @Column({ type: 'decimal', precision: 12, scale: 4 })
  value!: number;

  @Column({ length: 50 })
  unit!: string;

  @Column({ type: 'decimal', precision: 12, scale: 4 })
  lowerLimit!: number;

  @Column({ type: 'decimal', precision: 12, scale: 4 })
  upperLimit!: number;

  @Column({ default: true })
  isWithinSpec!: boolean;

  @Column({ type: 'timestamp' })
  measuredAt!: Date;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @ManyToOne(() => ProductionRunEntity, (run) => run.processMeasurements)
  @JoinColumn({ name: 'productionRunId' })
  productionRun!: ProductionRunEntity;
}
