/**
 * Site Entity — Represents a manufacturing site.
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { ProductionLineEntity } from './production-line.entity';

@Entity('sites')
export class SiteEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ length: 200 })
  name!: string;

  @Column({ length: 20, unique: true })
  code!: string;

  @Column({ length: 200 })
  location!: string;

  @Column({ type: 'text', default: '' })
  description!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @OneToMany(() => ProductionLineEntity, (line) => line.site)
  productionLines!: ProductionLineEntity[];
}
