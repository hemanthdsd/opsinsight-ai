# OpsInsight AI — Implementation Journey

> ⚠️ Independent portfolio prototype. Synthetic data only.

## Overview

This document records the complete implementation journey of OpsInsight AI,
from initial specification analysis through to working full-stack application.

## Phase 1 — Repository & Infrastructure

### What was built
- npm workspaces monorepo with 4 packages (`contracts`, `analytics`, `synthetic-data`, `api`, `web`)
- Shared TypeScript configuration with strict mode
- Prettier formatting
- Docker Compose with pgvector-enabled PostgreSQL
- Environment variable management

### Key decisions
- **Monorepo over multi-repo**: Shared types ensure API/frontend stay in sync
- **npm workspaces over Nx/Turborepo**: Simpler for portfolio scope
- **pgvector from day 1**: Even if semantic search comes later, the extension is ready

### Challenges
- Windows path handling with `mkdir` — resolved with PowerShell `New-Item`
- npm workspace resolution for Angular CLI — required @-scoped package name

---

## Phase 2 — Data Layer

### What was built
- 16+ TypeORM entities covering the full manufacturing data model
- Synthetic data generator with seed=42 for reproducibility
- AM-03 scenario: material lot P-104, oxygen excursions, overdue maintenance
- Historical similar deviation DEV-042

### Key decisions
- **TypeORM over Prisma**: Better NestJS integration, migration support
- **Seed-based generation**: Same data every time for demo reproducibility
- **300 deviations, 10K+ runs**: Enough data to be realistic but fast to query

---

## Phase 3 — Analytics & Dashboards

### What was built
- 15+ deterministic KPI functions (yield, FPY, scrap, rework, cycle time, etc.)
- Anomaly detection using z-score with rolling windows
- Shift-normalised comparison (volume-adjusted)
- Supplier lot comparison
- 23 unit tests — all passing

### Key decisions
- **Pure functions, no DB dependency**: Analytics package has zero external dependencies
- **Rate = 0-1 not percentage**: API returns rates, frontend multiplies by 100
- **Anomaly detection using z-score**: Simple but effective for portfolio demo

### Test results
```
23 passing (1.826s)
```

---

## Phase 4 — AI Investigation Workflow

### What was built
- 9 approved deterministic tools
- Investigation brief assembly with evidence registry
- Fact vs hypothesis separation
- Contributing factor ranking (lot=STRONG, O2=STRONG, maint=MODERATE, shift=WEAK)
- Prohibited action detection
- Deterministic fallback mode

### Key decisions
- **Deterministic fallback first**: Demo must work without Gemini API key
- **Tools are pure functions**: Same input always produces same output
- **Evidence is mandatory**: Zod schema enforces evidence IDs on facts
- **Shift correctly dismissed**: After volume normalisation, shift factor is WEAK

---

## Phase 5 — Frontend

### What was built
- Angular 18 with standalone components and lazy loading
- Enterprise design system (Inter font, Material Icons, custom SCSS)
- Dashboard with 8 KPI cards and defect distribution
- Deviation workbench with list/detail views
- Investigation brief viewer with facts/hypotheses visual separation
- Human review workflow (approve/reject/revise buttons)
- Audit trail timeline
- AI use-case portfolio with priority scoring
- Business case calculator with adjustable inputs
- About page with architecture and controls

### Key decisions
- **Custom SCSS over Angular Material**: Full control over enterprise aesthetics
- **Lazy-loaded standalone components**: Each page is independently loaded
- **Material Icons Outlined**: Consistent, professional icon set

---

## Phase 6 — Governance & Portfolio

### What was built
- 8 AI use cases with deterministic priority scoring
- Value vs feasibility matrix
- ROI calculator with transparent fictional assumptions
- Audit trail with colour-coded event timeline
- 25 evaluation scenarios across 5 categories

### Key decisions
- **Deterministic scoring formula**: 40% value + 30% feasibility + 20% risk + 10% speed
- **All assumptions labelled**: Every financial number marked as fictional
- **Append-only audit**: No UPDATE on audit_events table

---

## Phase 7 — Documentation

### What was built
- Executive summary
- Business requirements document
- Stakeholder map with RACI matrix
- Solution architecture
- AI agent design
- Requirements traceability matrix
- Deployment guide
- Iteration log
- Implementation journey (this document)
- README with quick start

---

## Build Verification

| Check | Result |
|-------|--------|
| Analytics unit tests | ✅ 23/23 pass |
| API TypeScript compilation | ✅ Clean |
| Angular frontend build | ✅ Clean (1.40 MB initial) |
| Docker Compose config | ✅ Valid |
| Evaluation scenarios defined | ✅ 25 scenarios |

## File Count

| Directory | Files | Purpose |
|-----------|-------|---------|
| apps/api/src/ | ~30 | NestJS backend |
| apps/web/src/ | ~15 | Angular frontend |
| packages/contracts/src/ | 5 | Shared types |
| packages/analytics/src/ | 3 | KPI functions + tests |
| packages/synthetic-data/src/ | 2 | Data generator |
| docs/ | 10+ | Documentation |
| prompts/ | 1 | AI prompt templates |
| evals/ | 1 | Evaluation scenarios |
| scripts/ | 3 | Seed, eval, init |

## What makes this different

1. **Not a chatbot demo**: Controlled, auditable AI workflow with deterministic tools
2. **Evidence-first**: Every claim has source record references
3. **Safety by design**: Prohibited actions are checked before execution
4. **Human gate**: Mandatory review before AI output becomes "reviewed"
5. **Works without AI**: Deterministic fallback produces identical structure
6. **All data synthetic**: Zero risk of exposing real information
7. **Assumptions transparent**: Every financial estimate clearly labelled as fictional
