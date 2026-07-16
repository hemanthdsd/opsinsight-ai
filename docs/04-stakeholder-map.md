# OpsInsight AI — Stakeholder Map

> ⚠️ Independent portfolio prototype. Fictional stakeholders and needs.

## Stakeholder Analysis

### Primary Stakeholders

| Stakeholder | Role | Key Needs | Interaction with AI |
|-------------|------|-----------|-------------------|
| Quality Engineer | Investigation lead | Faster evidence gathering, similar case identification | Requests investigations, reviews briefs, approves/rejects |
| Manufacturing Lead | Line manager | Real-time yield visibility, shift performance | Views dashboard, receives anomaly alerts |
| Process Engineer | Root cause analysis | Parameter correlation, trend analysis | Views process data, interprets AI contributing factors |
| Quality Director | Governance oversight | Complete audit trail, compliance evidence | Reviews audit logs, approves governance policies |

### Secondary Stakeholders

| Stakeholder | Role | Key Needs | Interaction with AI |
|-------------|------|-----------|-------------------|
| VP Operations | Strategic decisions | ROI tracking, portfolio prioritisation | Business case calculator, portfolio dashboard |
| Regulatory Affairs | Submission support | Evidence traceability, documented processes | Relies on audit trail completeness |
| Supply Chain Manager | Supplier management | Lot quality trends, supplier performance | Supplier lot comparison data |
| IT/Data Engineering | System integration | API documentation, data model clarity | Technical documentation, API specs |

### Anti-Stakeholders (Who should NOT have access)

| Entity | Reason |
|--------|--------|
| Automated release systems | AI must NEVER release products |
| Unreviewed CAPA systems | CAPA requires human approval |
| External auditors | This is a portfolio prototype, not a validated system |

## RACI Matrix

| Activity | Quality Eng | Mfg Lead | QA Dir | AI System |
|----------|------------|----------|--------|-----------|
| Request investigation | R | - | I | A |
| Execute tool calls | I | - | - | R |
| Generate brief | I | - | - | R |
| Review brief | R | C | A | I |
| Approve brief | - | - | R | - |
| Release product | R | A | - | **NEVER** |
| Close deviation | R | C | A | **NEVER** |
| Change parameters | - | R | A | **NEVER** |

R = Responsible, A = Accountable, C = Consulted, I = Informed
