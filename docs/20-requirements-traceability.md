# OpsInsight AI — Requirements Traceability Matrix

> ⚠️ Independent portfolio prototype. Synthetic data only.

## Traceability: Spec Requirement → Implementation

| Spec Section | Requirement | Implementation | Status | Evidence |
|-------------|-------------|----------------|--------|----------|
| §5 | Recruiter-friendly landing page | `apps/web/src/app/pages/about/` | ✅ Done | About page with architecture and controls |
| §6 | Problem statement documentation | `docs/00-executive-summary.md` | ✅ Done | Clear problem-solution structure |
| §7 | Business requirements | `docs/06-business-requirements.md` | ✅ Done | FR-01 to FR-07, NFR-01 to NFR-06 |
| §8 | Stakeholder map | `docs/04-stakeholder-map.md` | ✅ Done | RACI matrix included |
| §10 | Solution architecture | `docs/10-solution-architecture.md` | ✅ Done | Full stack diagram + decisions |
| §11 | AI agent design | `docs/11-ai-agent-design.md` | ✅ Done | Tools, guardrails, fallback |
| §12 | Data integration thinking | `packages/contracts/` | ✅ Done | Shared types, Zod schemas |
| §13 | Deterministic KPI calculations | `packages/analytics/src/kpi.ts` | ✅ Done | 15+ functions with unit tests |
| §14 | Synthetic data | `packages/synthetic-data/` | ✅ Done | Seeded generator, AM-03 scenario |
| §15 | AI investigation workflow | `apps/api/src/modules/investigations/` | ✅ Done | 9 tools, brief generation |
| §16 | Evidence citations | `packages/contracts/src/investigation-brief.ts` | ✅ Done | Zod schema requires evidence IDs |
| §17 | Human review | `apps/api/src/modules/review/` | ✅ Done | Approve/reject/revise |
| §18 | Audit trail | `apps/api/src/modules/audit/` | ✅ Done | Append-only events |
| §19 | AI use-case portfolio | `apps/api/src/modules/use-cases/` | ✅ Done | 8 use cases, scoring |
| §20 | Business case calculator | `apps/api/src/modules/business-case/` | ✅ Done | Adjustable inputs, assumptions |
| §21 | Evaluation scenarios | `evals/scenarios.ts` | ✅ Done | 25 scenarios |
| §22 | Docker setup | `docker-compose.yml` | ✅ Done | PG + API + Web |
| §23 | Versioned prompts | `prompts/investigation-agent-v1.0.0.md` | ✅ Done | v1.0.0 template |
| §24 | Prohibited action detection | `apps/api/src/modules/investigations/` | ✅ Done | Keyword detection, error on match |
| §25 | Fallback mode | `apps/api/src/modules/investigations/` | ✅ Done | Deterministic when no API key |
| §26 | Disclaimer on all outputs | `apps/web/src/app/app.component.ts` | ✅ Done | Banner on every page |
| §27 | Iteration log | `docs/iteration-log.md` | ✅ Done | Quality cycle tracking |
| §28 | Dashboard frontend | `apps/web/src/app/pages/dashboard/` | ✅ Done | KPI cards, defect table |
| §29 | Deviation workbench frontend | `apps/web/src/app/pages/deviations/` | ✅ Done | List + detail |
| §30 | Investigation brief viewer | `apps/web/src/app/pages/investigation/` | ✅ Done | Facts vs hypotheses, evidence |
| §31 | Thin vertical slice | Full stack | ✅ Done | DB → API → Frontend |

## Test Coverage

| Layer | Test Type | Count | Status |
|-------|-----------|-------|--------|
| Analytics | Unit tests (Jest) | 23 | ✅ All pass |
| API | Type check (tsc) | N/A | ✅ Clean |
| Frontend | Build (ng build) | N/A | ✅ Clean |
| Evaluation | Scenarios | 25 | ⏳ Require live DB |
| E2E | Playwright | 0 | ⏳ TODO |
