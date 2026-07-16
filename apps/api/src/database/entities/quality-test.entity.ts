/**
 * Quality Test Entity — Test results for production runs.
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

@Entity('quality_tests')
@Index(['productionRunId'])
@Index(['result'])
@Index(['defectCategory'])
export class QualityTestEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid')
  productionRunId!: string;

  @Column({ length: 100 })
  testType!: string;

  @Column({ length: 100 })
  testMethod!: string;

  @Column({ length: 20 })
  result!: string;

  @Column({ type: 'decimal', precision: 12, scale: 4, nullable: true })
  value!: number | null;

  @Column({ length: 50, default: '' })
  unit!: string;

  @Column({ length: 200, default: '' })
  specification!: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  defectCategory!: string | null;

  @Column({ type: 'timestamp' })
  testedAt!: Date;

  @Column({ length: 100, default: 'SYSTEM' })
  testerId!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @ManyToOne(() => ProductionRunEntity, (run) => run.qualityTests)
  @JoinColumn({ name: 'productionRunId' })
  productionRun!: ProductionRunEntity;
}
