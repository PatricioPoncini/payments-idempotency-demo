import express, { type NextFunction, type Request, type Response } from 'express';
import swaggerUi from 'swagger-ui-express';
import { openApiSpec } from './docs/openapi';
import { paymentRoutes } from './routes/payment.routes';
import { logger } from './utils/logger';

export const app = express();

app.use(express.json());

app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    logger.info(`${req.method} ${req.originalUrl} ${res.statusCode}`, {
      duration: `${Date.now() - start}ms`,
      idempotencyKey: req.header('Idempotency-Key'),
      replayed: res.getHeader('Idempotent-Replayed') === 'true' || undefined,
    });
  });
  next();
});

app.use('/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));
app.use('/payments', paymentRoutes);

app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
  logger.error('Unhandled error', { path: req.originalUrl, error: err instanceof Error ? err.stack : err });
  res.status(500).json({ error: 'Error interno' });
});
