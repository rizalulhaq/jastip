#!/bin/sh
set -e

# Clone gopay-gateway jika belum ada
if [ ! -d "/app/gopay-gateway" ]; then
  echo "Cloning gopay-gateway..."
  git clone https://github.com/ahmadzakiyox/gopay-api-gateaway.git /app/gopay-gateway
  cd /app/gopay-gateway && npm ci --production
fi

# Start gateway di background
cd /app/gopay-gateway && node server.js &

# Start Next.js
cd /app && exec node server.js
