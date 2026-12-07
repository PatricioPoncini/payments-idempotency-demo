import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

export type CreatePaymentInput = { amount: number; currency: string; customerId: string };

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'integer' })
  amount!: number;

  @Column({ type: 'varchar', length: 3 })
  currency!: string;

  @Column({ type: 'varchar', name: 'customer_id' })
  customerId!: string;

  @Column({ type: 'varchar' })
  status!: 'succeeded';

  @Column({ type: 'varchar', name: 'gateway_charge_id' })
  gatewayChargeId!: string;

  @Column({ type: 'varchar', name: 'idempotency_key', unique: true, nullable: true })
  idempotencyKey!: string | null;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt!: Date;
}
