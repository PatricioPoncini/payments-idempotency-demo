import { DataSource } from 'typeorm';
import { env } from '../config/env';
import { Payment } from '../entities/Payment';

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: env.databaseUrl,
  entities: [Payment],
  synchronize: true,
  logging: env.dbLogging ? ['query', 'error'] : ['error'],
});
