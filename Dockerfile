# ──────────────────────────────────────────────────────
#  Stage 1 — deps
#  Install only production dependencies so we can cache
#  this layer separately from the build step.
# ──────────────────────────────────────────────────────
FROM node:20-alpine AS deps
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app

COPY package*.json ./
RUN npm install --legacy-peer-deps

# ──────────────────────────────────────────────────────
#  Stage 2 — builder
#  Generate Prisma client + produce the Next.js build.
# ──────────────────────────────────────────────────────
FROM node:20-alpine AS builder
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Prisma client must be generated before next build
RUN npx prisma generate

ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# ──────────────────────────────────────────────────────
#  Stage 3 — runner
#  Minimal production image (~180 MB).
# ──────────────────────────────────────────────────────
FROM node:20-alpine AS runner
RUN apk add --no-cache libc6-compat openssl

WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Non-root user for security
RUN addgroup --system --gid 1001 nodejs \
 && adduser  --system --uid 1001 nextjs

# ── Next.js standalone output ───────────────────────
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static    ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public          ./public

# ── Prisma runtime (native binaries + CLI) ──────────
# serverExternalPackages causes standalone to include these, but we copy
# explicitly to guarantee correctness across Next.js versions.
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/.prisma      ./node_modules/.prisma
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/@prisma      ./node_modules/@prisma
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/prisma       ./node_modules/prisma

# ── Prisma schema + migrations ───────────────────────
COPY --from=builder --chown=nextjs:nodejs /app/prisma ./prisma

# ── Entrypoint script ────────────────────────────────
COPY --chown=nextjs:nodejs scripts/entrypoint.sh ./entrypoint.sh
# Fix Windows CRLF → LF in case the file was edited on Windows
RUN sed -i 's/\r//' ./entrypoint.sh \
 && chmod +x ./entrypoint.sh

# ── SQLite data directory (volume mount target) ──────
RUN mkdir -p /app/data && chown nextjs:nodejs /app/data

USER nextjs

EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# SQLite DB lives on the mounted volume, not inside the image layer
ENV DATABASE_URL="file:/app/data/inventory.db"

ENTRYPOINT ["/bin/sh", "./entrypoint.sh"]
