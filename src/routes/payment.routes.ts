import { Router } from 'express';
import { PaymentController } from '../controllers/payment.controller';
import { idempotency } from '../middlewares/idempotency.middleware';

const controller = new PaymentController();

export const paymentRoutes = Router()
  .post('/unsafe', controller.createUnsafe)
  .post('/', idempotency, controller.create)
  .get('/', controller.list)
  .delete('/', controller.reset);
