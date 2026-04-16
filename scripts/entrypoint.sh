#!/bin/sh
set -e

# ─────────────────────────────────────────────────────
#  entrypoint.sh
#  Run database migrations, then start the Next.js server.
#  This script runs every time the container starts.
#  Migrations are idempotent — already-applied ones are skipped.
# ─────────────────────────────────────────────────────

echo ""
echo "╔══════════════════════════════════╗"
echo "║      Shelf Storage  🚀           ║"
echo "╚══════════════════════════════════╝"
echo ""

# Ensure the data directory exists (safety net for volume mounts)
mkdir -p /app/data

echo "⏳ Running database migrations..."
node ./node_modules/prisma/build/index.js migrate deploy
echo "✅ Migrations complete."
echo ""

echo "🌐 Starting Next.js server on port ${PORT:-3000}..."
exec node server.js
