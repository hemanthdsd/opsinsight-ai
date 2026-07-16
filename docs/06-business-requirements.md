# OpsInsight AI — Business Requirements Document

> ⚠️ Independent portfolio prototype. Not affiliated with, commissioned by, or endorsed by Stryker.

## 1. Business Context

Medical device manufacturing operates under strict regulatory oversight (FDA 21 CFR Part 820, ISO 13485). When quality deviations occur, engineers must:

1. Gather evidence from 5-7 fragmented systems (MES, LIMS, SAP, eQMS, spreadsheets, operator logs)
2. Identify similar historical deviations manually
3. Draft investigation reports with complete root cause analysis
4. Submit for review through multi-level approval workflows
5. Track corrective actions to closure

Current average investigation time: **10-15 hours** per deviation.

## 2. Stakeholders

| Role | Need | Success Metric |
|------|------|----------------|
| Quality Engineer | Faster evidence gathering | Investigation time reduced 30%+ |
| Manufacturing Lead | Real-time yield visibility | Dashboard refresh < 5 seconds |
| Process Engineer | Historical pattern identification | Similar cases surfaced in < 2 seconds |
| Quality Director | Governance and audit trail | 100% AI action traceability |
| VP Operations | Portfolio ROI tracking | Measurable cost avoidance |

## 3. Functional Requirements

### FR-01: Manufacturing Dashboard
- Real-time KPI display (yield, FPY, scrap, rework, cycle time)
- Filter by site, line, product, date range, shift, supplier
- Anomaly detection highlighting declining trends
- **All calculations are deterministic code, not AI**

### FR-02: Deviation Workbench
- List view with severity, status, age, AI analysis indicator
- Detail view with linked production runs, quality tests, material lots, maintenance
- Click-through navigation from dashboard anomaly to deviation

### FR-03: AI Investigation Workflow
- Question-driven investigation initiation
- Scoped tool execution (9 approved tools only)
- Structured brief generation with evidence registry
- Facts clearly separated from hypotheses
- Confidence scores (not presented as probability of root cause)
- Data gaps explicitly listed
- Prohibited decisions listed

### FR-04: Evidence Traceability
- Every factual claim must reference source records
- Evidence IDs are clickable, linking to source data
- No unsupported claims presented as facts

### FR-05: Human Review
- Mandatory approval before brief becomes "reviewed"
- Three actions: Approve, Reject, Request Revision
- Reviewer name and reason recorded

### FR-06: Audit Trail
- Immutable log of every AI action, tool call, evidence retrieval, and human decision
- Queryable by entity, event type, and date
- Model version and prompt version recorded per analysis

### FR-07: Prohibited Actions
The AI must NEVER:
- Release a product
- Close a deviation
- Approve CAPA
- Change manufacturing parameters
- Execute SQL or shell commands
- Make autonomous regulated decisions
- Present unsupported claims as facts

## 4. Non-Functional Requirements

| ID | Requirement | Target |
|----|------------|--------|
| NFR-01 | Dashboard load time | < 2 seconds |
| NFR-02 | Investigation completion time | < 30 seconds |
| NFR-03 | Synthetic data volume | 10,000+ production runs |
| NFR-04 | Uptime | Portfolio demo availability |
| NFR-05 | Security | Input validation, no real PII |
| NFR-06 | Accessibility | WCAG 2.1 AA (best effort) |

## 5. Assumptions and Constraints

### Assumptions
- All data is synthetic — no real manufacturing data
- Business value estimates are clearly labelled as fictional
- Gemini API key is optional — deterministic fallback available
- Demo can run without internet (except for Gemini live mode)

### Constraints
- Must include portfolio disclaimer on every page
- Must use synthetic data only
- Must not store any real PII or manufacturing secrets
- Must clearly separate AI suggestions from human decisions

## 6. Acceptance Criteria

1. Dashboard displays 8+ KPI cards with real data from synthetic seed
2. Deviation list shows 300 deviations with correct severity/status
3. Investigation produces structured brief with 3+ facts and evidence citations
4. Material lot P-104 is identified as strong contributing factor
5. Shift correlation is correctly identified as weak after normalisation
6. Human review is required before status changes to "reviewed"
7. Audit trail shows complete action history
8. All tests pass
9. Docker Compose starts full stack with one command
