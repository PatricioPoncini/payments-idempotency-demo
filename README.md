# Idempotencia en un sistema de pagos

Demo de un servicio de pagos que muestra cómo evitar cobros duplicados cuando un cliente reintenta un request. Hecho con Express, TypeScript, TypeORM, Postgres y Redis.

> Una operación es idempotente si ejecutarla una o N veces deja el sistema en el mismo estado. En pagos: un reintento no cobra dos veces.

## Requisitos

- Node.js
- Docker

## Cómo levantarlo

```bash
cp .env.example .env
docker compose up -d
npm install
npm run dev
```

La API queda en `http://localhost:3000` y la documentación de los endpoints en **http://localhost:3000/docs** (Swagger).

## Cómo funciona

`POST /payments/unsafe` cobra en cada request. `POST /payments` exige el header `Idempotency-Key` y usa dos capas:

- **Redis** guarda `idem:{key}` con `SET NX`. El primer request reserva la key y cobra; si llega otro mientras tanto recibe `409`, y los reintentos posteriores reciben la respuesta original con el header `Idempotent-Replayed: true`.
- **Postgres** es la fuente de verdad: `idempotency_key` es `UNIQUE` y el service busca el pago antes de cobrar, así que aunque Redis pierda la key no se cobra de nuevo.

La lógica está en `src/middlewares/idempotency.middleware.ts` y `src/services/payment.service.ts`.

## Demo

Con el servidor levantado:

```bash
./scripts/demo-unsafe.sh
curl -X DELETE localhost:3000/payments
./scripts/demo-safe.sh
./scripts/demo-concurrent.sh
```

| Script | Qué muestra |
|---|---|
| `demo-unsafe.sh` | 3 reintentos sin idempotencia generan 3 cobros |
| `demo-safe.sh` | 3 reintentos con la misma key generan 1 cobro y 2 replays |
| `demo-concurrent.sh` | 2 requests en paralelo con la misma key: uno `201` y otro `409` |

`DELETE /payments` limpia Postgres y Redis entre corridas.

## Configuración

Variables en `.env.example`:

| Variable | Default | Descripción |
|---|---|---|
| `PORT` | `3000` | Puerto HTTP |
| `DATABASE_URL` | `postgres://postgres:postgres@localhost:5432/payments` | Conexión a Postgres |
| `REDIS_URL` | `redis://localhost:6379` | Conexión a Redis |
| `DB_LOGGING` | `false` | Loguea el SQL que ejecuta TypeORM |
| `GATEWAY_DELAY_MS` | `2000` | Demora del cobro simulado, para poder reintentar en vivo |
| `IDEMPOTENCY_TTL_SECONDS` | `86400` | Tiempo que se recuerda una respuesta en Redis |
