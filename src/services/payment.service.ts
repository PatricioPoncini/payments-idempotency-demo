import { AppDataSource } from '../infra/data-source';
import { redis } from '../infra/redis';
import { Payment, type CreatePaymentInput } from '../entities/Payment';
import { chargeCard } from './payment-gateway';
import { logger } from '../utils/logger';

export class PaymentService {
  private repo = AppDataSource.getRepository(Payment);

  async create(input: CreatePaymentInput, idempotencyKey: string | null = null): Promise<Payment> {
    if (idempotencyKey) {
      const existing = await this.repo.findOneBy({ idempotencyKey });
      if (existing) {
        logger.info('Payment already exists for idempotency key', { idempotencyKey, paymentId: existing.id });
        return existing;
      }
    }

    const charge = await chargeCard(input);

    const payment = await this.repo.save(
      this.repo.create({ ...input, status: charge.status, gatewayChargeId: charge.chargeId, idempotencyKey }),
    );
    logger.info('Payment created', { paymentId: payment.id, idempotencyKey: payment.idempotencyKey ?? undefined });
    return payment;
  }

  list(): Promise<Payment[]> {
    return this.repo.find({ order: { createdAt: 'ASC' } });
  }

  async reset(): Promise<void> {
    await this.repo.clear();
    const keys = await redis.keys('idem:*');
    if (keys.length) await redis.del(...keys);
    logger.info('Payments reset');
  }
}
