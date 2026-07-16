# ─── OpsInsight AI — Web Dockerfile ───────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app
COPY package*.json ./
COPY apps/web/package.json ./apps/web/
RUN npm ci --workspace=@opsinsight/web

COPY tsconfig.base.json ./
COPY apps/web/ ./apps/web/

RUN cd apps/web && npx ng build --configuration=production

# ─── Nginx image ─────────────────────────────────────────────
FROM nginx:alpine

COPY --from=builder /app/apps/web/dist/web/browser /usr/share/nginx/html

# SPA routing
RUN echo 'server { listen 80; server_name _; location / { root /usr/share/nginx/html; index index.html; try_files $uri $uri/ /index.html; } }' > /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
