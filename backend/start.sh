#!/bin/sh
set -e

MAX_RETRIES=30
COUNT=1

echo "[startup] Running prisma db push..."
until npx prisma db push --accept-data-loss; do
  echo "[startup] Schema sync failed (attempt ${COUNT}/${MAX_RETRIES}), retrying..."
  COUNT=$((COUNT + 1))
  if [ "$COUNT" -gt "$MAX_RETRIES" ]; then
    echo "[startup] Prisma db push failed after ${MAX_RETRIES} attempts"
    exit 1
  fi
  sleep 2
done

echo "[startup] Prisma schema is in sync"
exec npm run start
