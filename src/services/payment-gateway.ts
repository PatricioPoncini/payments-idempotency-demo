import { randomUUID } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';
import { env } from '../config/env';
import { logger } from '../utils/logger';
import type { CreatePaymentInput } from '../entities/Payment';

export async function chargeCard(input: CreatePaymentInput) {
  logger.info('Charging card', { customerId: input.customerId, amount: input.amount, currency: input.currency });
  await sleep(env.gatewayDelayMs);

  const chargeId = `ch_${randomUUID().slice(0, 8)}`;
  logger.info('Charge succeeded', { chargeId });
  return { chargeId, status: 'succeeded' as const };
}
