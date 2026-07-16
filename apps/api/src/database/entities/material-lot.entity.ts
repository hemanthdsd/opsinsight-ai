/**
 * Material Lot Entity — A batch of material from a supplier.
 * Lot P-104 will be seeded with elevated defect propensity.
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
import { SupplierEntity } from './supplier.entity';

@Entity('material_lots')
export class MaterialLotEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid')
  @Index()
  supplierId!: string;

  @Column({ length: 50 })
  @Index()
  lotNumber!: string;

  @Column({ length: 100 })
  materialType!: string;

  @Column({ type: 'date' })
  receivedDate!: string;

  @Column({ type: 'date', nullable: true })
  expiryDate!: string;

  @Column({ type: 'text', default: '' })
  certificateOfAnalysis!: string;

  @Column({ length: 50, default: 'Released' })
  status!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @ManyToOne(() => SupplierEntity, (supplier) => supplier.materialLots)
  @JoinColumn({ name: 'supplierId' })
  supplier!: SupplierEntity;
}
