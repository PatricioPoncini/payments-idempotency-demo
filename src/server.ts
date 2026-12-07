import 'reflect-metadata';
import { app } from './app';
import { env } from './config/env';
import { AppDataSource } from './infra/data-source';
import { redis } from './infra/redis';
import { logger } from './utils/logger';

async function main() {
  await AppDataSource.initialize();
  logger.info('Postgres connected');

  await redis.connect();
  logger.info('Redis connected');

  app.listen(env.port, () => logger.info('Server listening', { port: env.port }));
}

main().catch((err) => {
  logger.error('Failed to start server', { error: err instanceof Error ? err.stack : err });
  process.exit(1);
});
