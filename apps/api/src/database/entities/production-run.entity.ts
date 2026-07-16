/**
 * Production Run Entity — A single manufacturing run.
 * Core data for yield, cycle time, and defect calculations.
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
  OneToMany,
} from 'typeorm';
import { ProductionLineEntity } from './production-line.entity';
import { QualityTestEntity } from './quality-test.entity';
import { ProcessMeasurementEntity } from './process-measurement.entity';

@Entity('production_runs')
@Index(['productionLineId', 'startTime'])
@Index(['materialLotId'])
@Index(['shift'])
export class ProductionRunEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid', nullable: true })
  workOrderId!: string | null;

  @Column('uuid')
  productionLineId!: string;

  @Column('uuid')
  productId!: string;

  @Column({ type: 'uuid', nullable: true })
  materialLotId!: string | null;

  @Column({ type: 'uuid', nullable: true })
  equipmentId!: string | null;

  @Column({ length: 50 })
  @Index()
  runNumber!: string;

  @Column({ length: 20 })
  shift!: string;

  @Column({ type: 'timestamp' })
  startTime!: Date;

  @Column({ type: 'timestamp' })
  endTime!: Date;

  @Column({ length: 100, default: 'SYSTEM' })
  operatorId!: string;

  @Column({ type: 'int' })
  partsProduced!: number;

  @Column({ type: 'int' })
  partsAccepted!: number;

  @Column({ type: 'int', default: 0 })
  partsRejected!: number;

  @Column({ type: 'int', default: 0 })
  partsReworked!: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  cycleTimeMinutes!: number;

  @Column({ length: 20, default: 'COMPLETED' })
  status!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @ManyToOne(() => ProductionLineEntity, (line) => line.productionRuns)
  @JoinColumn({ name: 'productionLineId' })
  productionLine!: ProductionLineEntity;

  @OneToMany(() => QualityTestEntity, (test) => test.productionRun)
  qualityTests!: QualityTestEntity[];

  @OneToMany(() => ProcessMeasurementEntity, (m) => m.productionRun)
  processMeasurements!: ProcessMeasurementEntity[];
}
