# ─── OpsInsight AI — API Dockerfile ───────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app
COPY package*.json ./
COPY packages/contracts/package.json ./packages/contracts/
COPY packages/analytics/package.json ./packages/analytics/
COPY packages/synthetic-data/package.json ./packages/synthetic-data/
COPY apps/api/package.json ./apps/api/
RUN npm ci --workspace=@opsinsight/api --workspace=@opsinsight/contracts --workspace=@opsinsight/analytics --workspace=@opsinsight/synthetic-data

COPY tsconfig.base.json ./
COPY packages/ ./packages/
COPY apps/api/ ./apps/api/

RUN npm run build -w @opsinsight/api

# ─── Production image ────────────────────────────────────────
FROM node:20-alpine

WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages/contracts/dist ./packages/contracts/dist
COPY --from=builder /app/packages/analytics/dist ./packages/analytics/dist
COPY --from=builder /app/apps/api/dist ./apps/api/dist
COPY --from=builder /app/apps/api/package.json ./apps/api/

EXPOSE 3000

CMD ["node", "apps/api/dist/main.js"]
