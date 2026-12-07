import type { Request, Response } from 'express';
import { PaymentService } from '../services/payment.service';
import type { CreatePaymentInput } from '../entities/Payment';

const isValid = (b: Partial<CreatePaymentInput>) =>
  Number.isInteger(b.amount) && b.amount! > 0 && b.currency?.length === 3 && !!b.customerId;

export class PaymentController {
  constructor(private readonly service = new PaymentService()) {}

  createUnsafe = async (req: Request, res: Response) => {
    if (!isValid(req.body)) return res.status(400).json({ error: 'Body inválido' });
    const payment = await this.service.create(req.body);
    res.status(201).json(payment);
  };

  create = async (req: Request, res: Response) => {
    if (!isValid(req.body)) return res.status(400).json({ error: 'Body inválido' });
    const payment = await this.service.create(req.body, res.locals.idempotencyKey);
    res.status(201).json(payment);
  };

  list = async (_req: Request, res: Response) => {
    const payments = await this.service.list();
    res.json({ count: payments.length, payments });
  };

  reset = async (_req: Request, res: Response) => {
    await this.service.reset();
    res.status(204).end();
  };
}
