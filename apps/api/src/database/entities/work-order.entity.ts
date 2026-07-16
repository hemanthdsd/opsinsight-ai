/**
 * Work Order Entity — Manufacturing work orders.
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('work_orders')
@Index(['productId'])
@Index(['productionLineId'])
export class WorkOrderEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid')
  productId!: string;

  @Column('uuid')
  productionLineId!: string;

  @Column({ length: 50, unique: true })
  orderNumber!: string;

  @Column({ type: 'int' })
  quantity!: number;

  @Column({ type: 'date' })
  scheduledDate!: string;

  @Column({ length: 30, default: 'COMPLETED' })
  status!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
