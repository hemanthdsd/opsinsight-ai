# OpsInsight AI — Executive Summary

> **Independent portfolio prototype. Not affiliated with, commissioned by, or endorsed by Stryker. Synthetic data only. Not for production or regulated decision-making.**

## Overview

**OpsInsight AI** is an AI-Assisted Manufacturing Deviation and Yield Intelligence Platform designed to demonstrate how an AI Business Analyst operates within regulated medical-device manufacturing.

## The Problem

Operational and quality information in medical-device manufacturing is often distributed across multiple systems — MES, LIMS, SAP, eQMS, spreadsheets, and manual records. When a quality deviation occurs, analysts must manually gather evidence from these fragmented sources, often repeating investigation work that was done for similar deviations in the past.

## The Solution

OpsInsight AI combines:

1. **Manufacturing Performance Dashboards** — Deterministic KPI calculations (yield, first-pass yield, scrap, rework, cycle time) with anomaly detection
2. **Deviation Investigation Workbench** — Linked view of production runs, quality tests, material lots, maintenance, and process measurements
3. **Controlled AI Investigation Workflow** — The AI plans investigations, calls only approved deterministic tools, retrieves similar historical cases, and generates structured briefs with evidence citations
4. **Human Review & Approval** — Mandatory before any AI-generated brief becomes "reviewed"
5. **Audit Trail** — Immutable log of every AI action, tool call, and human decision
6. **AI Use-Case Portfolio** — Deterministic scoring of AI opportunities
7. **Agent Evaluation Centre** — 25+ scenarios testing groundedness, safety, and correctness

## Key Differentiators

| Feature | Traditional Dashboard | OpsInsight AI |
|---------|----------------------|---------------|
| Data aggregation | Manual cross-system queries | Automated tool-based retrieval |
| Similar case finding | Keyword search or memory | Semantic + metadata hybrid retrieval |
| Root cause support | Analyst experience only | Deterministic analytics + AI summary |
| Evidence traceability | Manual citation | Automated evidence registry |
| Decision authority | Varies | Always human — AI is advisory only |
| Quality of AI output | Uncontrolled | Schema-validated, citation-required |

## Business Value (Fictional Assumptions)

- **30% reduction** in evidence-gathering time per deviation investigation
- **15% reduction** in repeat deviations through better knowledge reuse
- **Estimated annual benefit**: €450,000 (fictional — all assumptions clearly labelled)
- **Payback period**: ~8 months (fictional)

## Technology Stack

- Angular 18 (frontend), NestJS (backend), PostgreSQL with pgvector
- Gemini API with provider abstraction (+ deterministic fallback for demos)
- TypeORM, Zod validation, Jest + Playwright testing, Docker Compose

## Recruiter Demo

The 5-minute guided demo walks through:
1. Yield decline spotted on AM-03 dashboard
2. Deviation detail with linked records
3. AI investigation identifying material lot + oxygen as primary factors
4. Shift correlation correctly dismissed after normalisation
5. Human review and approval
6. Audit trail showing complete action history

**No API key required** — the demo uses pre-computed deterministic results.

---

*Created as part of Phase 0 — Discovery and Framing*
