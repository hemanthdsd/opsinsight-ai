# OpsInsight AI — Solution Architecture

> ⚠️ Independent portfolio prototype. Not affiliated with, commissioned by, or endorsed by Stryker.

## Architecture Overview

OpsInsight AI follows a monorepo architecture with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────────────┐
│                      Presentation Layer                        │
│  Angular 18 · Standalone Components · SCSS Design System       │
│  Pages: Dashboard, Deviation List/Detail, Investigation Brief, │
│         Audit Trail, About, Guided Demo                        │
└─────────────────────────────┬───────────────────────────────────┘
                              │ HTTP (REST)
┌─────────────────────────────▼───────────────────────────────────┐
│                        API Layer                                │
│  NestJS · TypeORM · Swagger · Validation · CORS                │
│  Modules: Health, Dashboard, Deviations, Investigations,        │
│           Review, Audit, Use-Cases, Business-Case              │
├─────────────────────────────────────────────────────────────────┤
│                    Shared Packages                              │
│  @opsinsight/contracts   │ Types, Enums, Zod Schemas           │
│  @opsinsight/analytics   │ Deterministic KPI Functions          │
│  @opsinsight/synthetic-data │ Reproducible Data Generator      │
├─────────────────────────────────────────────────────────────────┤
│                     AI Core Layer                               │
│  Provider Abstraction (Gemini + Fallback)                      │
│  Tool Registry · Orchestrator · Prompt Templates               │
│  Evidence Registry · Brief Assembly · Validation               │
├─────────────────────────────────────────────────────────────────┤
│                      Data Layer                                 │
│  PostgreSQL 16 + pgvector                                      │
│  16+ Tables · Indexes · Audit (append-only)                    │
│  Synthetic Seed: 10K+ runs, 300 deviations, 2K+ tests         │
└─────────────────────────────────────────────────────────────────┘
```

## Key Design Decisions

### 1. Monorepo with npm Workspaces
**Why**: Shared types ensure API and frontend stay in sync. Analytics package is testable independently.

### 2. Deterministic Analytics Separated from AI
**Why**: Manufacturing KPIs are mathematical formulas, not opinions. They MUST be deterministic and testable. The AI explains results — it doesn't compute them.

### 3. TypeORM with PostgreSQL
**Why**: Mature ORM with migration support. PostgreSQL provides jsonb for flexible metadata storage and pgvector for semantic search.

### 4. Zod Schema Validation for AI Output
**Why**: LLM outputs are unpredictable. Zod validation catches malformed briefs before they reach users. Evidence requirements are enforced at the schema level.

### 5. Provider Abstraction
**Why**: The portfolio should work without API keys. The fallback mode produces structurally identical output, ensuring the demo is always available.

### 6. Append-Only Audit
**Why**: Regulatory environments demand immutable audit trails. The audit_events table has no UPDATE capability — only INSERT.

## Database Schema Summary

| Table | Purpose | Row Count (Seed) |
|-------|---------|------------------|
| sites | Manufacturing sites | 2 |
| production_lines | Lines within sites | 6 |
| equipment | Equipment on lines | 12 |
| products | Fictional medical devices | 12 |
| suppliers | Material suppliers | 20 |
| material_lots | Supplier material batches | 100 |
| work_orders | Manufacturing work orders | 500 |
| production_runs | Individual runs | 10,000+ |
| process_measurements | Sensor readings | 20,000+ |
| quality_tests | Test results | 2,000+ |
| maintenance_events | Scheduled/completed maintenance | 200 |
| deviations | Quality deviations | 300 |
| deviation_links | Links to related records | ~150 |
| capa_actions | Corrective/preventive actions | ~100 |
| ai_analysis_runs | AI investigation records | Dynamic |
| ai_tool_calls | Tool call log | Dynamic |
| ai_analysis_evidence | Evidence citations | Dynamic |
| review_decisions | Human review records | Dynamic |
| audit_events | Immutable audit log | Dynamic |

## API Endpoints

| Method | Path | Purpose |
|--------|------|---------|
| GET | /api/health | System health check |
| GET | /api/dashboard/kpi-summary | Executive KPIs |
| GET | /api/dashboard/yield-trend | Daily yield trend |
| GET | /api/dashboard/defect-pareto | Defect Pareto |
| GET | /api/deviations | Deviation list |
| GET | /api/deviations/:id | Deviation detail |
| POST | /api/investigations/request | Request investigation |
| GET | /api/investigations/:id | Get analysis detail |
| POST | /api/reviews | Submit human review |
| GET | /api/audit/recent | Recent audit events |
| GET | /api/audit/:type/:id | Entity audit history |

## Security Considerations

1. **No real PII**: All names are fictional (e.g., "Quality Engineer A")
2. **Input validation**: class-validator on all API inputs, Zod on AI outputs
3. **CORS**: Restricted to frontend origin
4. **No authentication**: Portfolio prototype — authentication is mocked
5. **Request tracing**: UUID attached to every request via middleware
