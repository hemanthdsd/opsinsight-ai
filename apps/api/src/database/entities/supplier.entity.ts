/**
 * Supplier Entity — Fictional material supplier.
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { MaterialLotEntity } from './material-lot.entity';

@Entity('suppliers')
export class SupplierEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ length: 200 })
  name!: string;

  @Column({ length: 50, unique: true })
  code!: string;

  @Column({ length: 100 })
  materialType!: string;

  @Column({ length: 50, default: 'Qualified' })
  qualificationStatus!: string;

  @Column({ length: 200, default: '' })
  location!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @OneToMany(() => MaterialLotEntity, (lot) => lot.supplier)
  materialLots!: MaterialLotEntity[];
}
