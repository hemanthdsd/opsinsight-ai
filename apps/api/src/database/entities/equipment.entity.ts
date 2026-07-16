/**
 * Equipment Entity — Manufacturing equipment within a production line.
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('equipment')
export class EquipmentEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid')
  @Index()
  productionLineId!: string;

  @Column({ length: 200 })
  name!: string;

  @Column({ length: 50, unique: true })
  code!: string;

  @Column({ length: 100 })
  equipmentType!: string;

  @Column({ length: 200, default: '' })
  manufacturer!: string;

  @Column({ type: 'date', nullable: true })
  installDate!: string;

  @Column({ default: true })
  isActive!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
