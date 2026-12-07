import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import { redis } from '../infra/redis';

const PROCESSING = 'processing';
const PROCESSING_TTL_SECONDS = 30;

export async function idempotency(req: Request, res: Response, next: NextFunction) {
  const key = req.header('Idempotency-Key');
  if (!key) {
    res.status(400).json({ error: 'Falta el header Idempotency-Key' });
    return;
  }
  const redisKey = `idem:${key}`;

  const reserved = await redis.set(redisKey, PROCESSING, 'EX', PROCESSING_TTL_SECONDS, 'NX');

  if (!reserved) {
    const saved = await redis.get(redisKey);

    if (saved === PROCESSING) {
      res.status(409).json({ error: 'Ya hay un pago en proceso con esta Idempotency-Key' });
      return;
    }

    const { statusCode, body } = JSON.parse(saved!);
    res.setHeader('Idempotent-Replayed', 'true');
    res.status(statusCode).json(body);
    return;
  }

  const originalJson = res.json.bind(res);
  res.json = (body: unknown) => {
    if (res.statusCode < 300) {
      void redis.set(redisKey, JSON.stringify({ statusCode: res.statusCode, body }), 'EX', env.idempotencyTtlSeconds);
    } else {
      void redis.del(redisKey);
    }
    return originalJson(body);
  };

  res.locals.idempotencyKey = key;
  next();
}
