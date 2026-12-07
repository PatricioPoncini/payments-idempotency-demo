#!/usr/bin/env bash
API=${API:-http://localhost:3000}
KEY=${KEY:-$(uuidgen | tr 'A-Z' 'a-z')}
BODY='{"amount": 5000, "currency": "usd", "customerId": "cus_123"}'

echo "Idempotency-Key: $KEY"
for i in 1 2 3; do
  echo "Intento $i"
  curl -s -i -X POST "$API/payments" \
    -H 'Content-Type: application/json' \
    -H "Idempotency-Key: $KEY" \
    -d "$BODY" | grep -E '^(HTTP|Idempotent-Replayed)|^\{'
  echo
done

echo "Pagos en la DB"
curl -s "$API/payments" | grep -o '"count":[0-9]*'
