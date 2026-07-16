# OpsInsight AI — Deployment Guide

> ⚠️ Independent portfolio prototype. Not for production deployment.

## Quick Start (Development)

### Prerequisites
- Node.js ≥ 20
- Docker & Docker Compose
- npm ≥ 9

### Steps

```bash
# 1. Clone repository
git clone <repository-url>
cd opsinsight-ai

# 2. Install dependencies
npm install

# 3. Start database
docker compose up -d postgres

# 4. Wait for healthy
docker compose ps  # Should show "healthy"

# 5. Seed database
npm run db:seed

# 6. Start API (Terminal 1)
npm run dev:api

# 7. Start Frontend (Terminal 2)
npm run dev:web

# 8. Access
# Frontend: http://localhost:4200
# API Docs: http://localhost:3000/api/docs
```

## Docker Compose (Full Stack)

```bash
# Start everything
docker compose up --build

# Access
# Frontend: http://localhost:4200
# API: http://localhost:3000/api
# API Docs: http://localhost:3000/api/docs
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| DATABASE_HOST | localhost | PostgreSQL host |
| DATABASE_PORT | 5432 | PostgreSQL port |
| DATABASE_NAME | opsinsight | Database name |
| DATABASE_USER | opsinsight | Database user |
| DATABASE_PASSWORD | opsinsight_dev_password | Database password |
| API_PORT | 3000 | API server port |
| NODE_ENV | development | Environment (development/production) |
| DEMO_MODE | true | Enable demo mode |
| CORS_ORIGIN | http://localhost:4200 | Allowed CORS origin |
| GEMINI_API_KEY | (empty) | Optional Gemini API key |
| AI_PROVIDER | gemini | AI provider (gemini/mock) |
| LOG_LEVEL | info | Log level |

## Without Docker (No Database)

The application gracefully handles missing database connections:

1. Frontend loads and displays all pages
2. Dashboard shows "API Not Available" message with setup instructions
3. About page shows full project information
4. Business case calculator works entirely client-side (after initial API call)

## Demo Mode

When `DEMO_MODE=true` or no `GEMINI_API_KEY` is set:

- Investigation workflow uses deterministic fallback
- All tools execute identically (they're pure functions)
- Brief assembly uses template-based construction
- UI shows "Demo Fallback" badge
- No external API calls are made

## Production Deployment

### Docker

```bash
docker compose up -d --build
```

### Manual

```bash
# Build
npm run build

# Start API
cd apps/api && node dist/main.js

# Serve frontend (nginx or similar)
# Copy apps/web/dist/web/browser to nginx webroot
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `ECONNREFUSED :5432` | Start PostgreSQL: `docker compose up -d postgres` |
| `relation does not exist` | Run seed: `npm run db:seed` |
| `angular build fails` | Check `npm install` completed in workspace |
| `CORS error` | Set `CORS_ORIGIN` to frontend URL |
| `Gemini API error` | Check `GEMINI_API_KEY` or use demo mode |
