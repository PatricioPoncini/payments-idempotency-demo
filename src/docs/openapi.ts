const paymentInput = {
  type: 'object',
  required: ['amount', 'currency', 'customerId'],
  properties: {
    amount: { type: 'integer', minimum: 1, description: 'Monto en centavos', example: 5000 },
    currency: { type: 'string', minLength: 3, maxLength: 3, example: 'usd' },
    customerId: { type: 'string', example: 'cus_123' },
  },
};

const payment = {
  type: 'object',
  properties: {
    id: { type: 'string', format: 'uuid' },
    amount: { type: 'integer', example: 5000 },
    currency: { type: 'string', example: 'usd' },
    customerId: { type: 'string', example: 'cus_123' },
    status: { type: 'string', enum: ['succeeded'] },
    gatewayChargeId: { type: 'string', example: 'ch_1a2b3c4d' },
    idempotencyKey: { type: 'string', nullable: true },
    createdAt: { type: 'string', format: 'date-time' },
  },
};

const error = {
  type: 'object',
  properties: { error: { type: 'string' } },
};

const json = (schema: object) => ({ 'application/json': { schema } });
const errorResponse = (description: string) => ({ description, content: json({ $ref: '#/components/schemas/Error' }) });

export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Idempotency Payments Demo',
    version: '1.0.0',
    description: 'Servicio de pagos para demostrar idempotencia con Redis y Postgres.',
  },
  servers: [{ url: '/' }],
  components: {
    schemas: { PaymentInput: paymentInput, Payment: payment, Error: error },
  },
  paths: {
    '/payments': {
      post: {
        summary: 'Crear un pago idempotente',
        description:
          'Reintentos con la misma `Idempotency-Key` devuelven la respuesta original sin volver a cobrar. ' +
          'Si otro request con la misma key está en curso, responde 409.',
        parameters: [
          {
            name: 'Idempotency-Key',
            in: 'header',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
        ],
        requestBody: { required: true, content: json({ $ref: '#/components/schemas/PaymentInput' }) },
        responses: {
          201: {
            description: 'Pago creado, o respuesta original si es un reintento',
            headers: {
              'Idempotent-Replayed': {
                description: 'Presente con valor `true` cuando la respuesta es un replay',
                schema: { type: 'string', enum: ['true'] },
              },
            },
            content: json({ $ref: '#/components/schemas/Payment' }),
          },
          400: errorResponse('Body inválido o falta el header Idempotency-Key'),
          409: errorResponse('Ya hay un pago en proceso con esta Idempotency-Key'),
        },
      },
      get: {
        summary: 'Listar pagos',
        responses: {
          200: {
            description: 'Pagos ordenados por fecha de creación',
            content: json({
              type: 'object',
              properties: {
                count: { type: 'integer' },
                payments: { type: 'array', items: { $ref: '#/components/schemas/Payment' } },
              },
            }),
          },
        },
      },
      delete: {
        summary: 'Resetear la demo',
        description: 'Borra los pagos de Postgres y las keys de idempotencia de Redis.',
        responses: { 204: { description: 'Demo reseteada' } },
      },
    },
    '/payments/unsafe': {
      post: {
        summary: 'Crear un pago sin idempotencia',
        description: 'Cada request cobra de nuevo, aunque sea un reintento.',
        requestBody: { required: true, content: json({ $ref: '#/components/schemas/PaymentInput' }) },
        responses: {
          201: { description: 'Pago creado', content: json({ $ref: '#/components/schemas/Payment' }) },
          400: errorResponse('Body inválido'),
        },
      },
    },
  },
};
