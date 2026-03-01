#!/bin/sh
set -e

MAX_RETRIES=30
COUNT=1

until npx prisma db push --accept-data-loss >/dev/null 2>&1; do
  echo "[startup] Waiting for database / schema sync failed (attempt ${COUNT}/${MAX_RETRIES})"
  COUNT=$((COUNT + 1))
  if [ "$COUNT" -gt "$MAX_RETRIES" ]; then
    echo "[startup] Prisma db push failed after ${MAX_RETRIES} attempts"
    exit 1
  fi
  sleep 2
done

echo "[startup] Prisma schema is in sync"
exec npm run start
