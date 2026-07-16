/**
 * Production Line Entity — A manufacturing line within a site.
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { SiteEntity } from './site.entity';
import { ProductionRunEntity } from './production-run.entity';

@Entity('production_lines')
export class ProductionLineEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid')
  @Index()
  siteId!: string;

  @Column({ length: 200 })
  name!: string;

  @Column({ length: 20, unique: true })
  code!: string;

  @Column({ length: 100 })
  processType!: string;

  @Column({ type: 'text', default: '' })
  description!: string;

  @Column({ default: true })
  isActive!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @ManyToOne(() => SiteEntity, (site) => site.productionLines)
  @JoinColumn({ name: 'siteId' })
  site!: SiteEntity;

  @OneToMany(() => ProductionRunEntity, (run) => run.productionLine)
  productionRuns!: ProductionRunEntity[];
}
