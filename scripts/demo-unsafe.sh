#!/usr/bin/env bash
API=${API:-http://localhost:3000}
BODY='{"amount": 5000, "currency": "usd", "customerId": "cus_123"}'

for i in 1 2 3; do
  echo "Intento $i"
  curl -s -X POST "$API/payments/unsafe" -H 'Content-Type: application/json' -d "$BODY"
  echo
done

echo "Pagos en la DB"
curl -s "$API/payments" | grep -o '"count":[0-9]*'
