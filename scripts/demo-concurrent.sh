#!/usr/bin/env bash
API=${API:-http://localhost:3000}
KEY=${KEY:-$(uuidgen | tr 'A-Z' 'a-z')}
BODY='{"amount": 7500, "currency": "usd", "customerId": "cus_456"}'

send() {
  curl -s -o /dev/null -w "Request $1: HTTP %{http_code}\n" -X POST "$API/payments" \
    -H 'Content-Type: application/json' -H "Idempotency-Key: $KEY" -d "$BODY"
}

echo "Idempotency-Key: $KEY"
send A & send B & wait
