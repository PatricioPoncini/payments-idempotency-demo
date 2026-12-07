import dotenv from 'dotenv';

dotenv.config({ quiet: true });

export const env = {
  port: Number(process.env.PORT ?? 3000),
  databaseUrl: process.env.DATABASE_URL ?? 'postgres://postgres:postgres@localhost:5432/payments',
  redisUrl: process.env.REDIS_URL ?? 'redis://localhost:6379',
  dbLogging: process.env.DB_LOGGING === 'true',
  gatewayDelayMs: Number(process.env.GATEWAY_DELAY_MS ?? 2000),
  idempotencyTtlSeconds: Number(process.env.IDEMPOTENCY_TTL_SECONDS ?? 86400),
};
