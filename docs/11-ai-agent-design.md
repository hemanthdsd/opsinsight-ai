# OpsInsight AI — AI Agent Design

> ⚠️ Independent portfolio prototype. Not affiliated with, commissioned by, or endorsed by Stryker.

## 1. Design Principles

The AI agent in OpsInsight AI is **NOT a generic chatbot**. It operates through a controlled, auditable workflow with strict constraints:

1. **Deterministic First**: All calculations (KPIs, comparisons, anomaly detection) use code functions, not LLM reasoning
2. **Tools, Not Free-Form**: The AI can only call pre-approved deterministic tools
3. **Evidence Required**: Every factual statement must reference specific source records
4. **Facts ≠ Hypotheses**: Visual and structural separation is mandatory
5. **Human Gate**: No brief is finalised without human approval
6. **Full Auditability**: Every tool call, input, output, and timing is logged
7. **Prohibited Actions**: The AI cannot take regulated actions
8. **Graceful Degradation**: When no API key is available, deterministic fallback produces identical structure

## 2. Agent Architecture

```
User Question
    │
    ▼
┌──────────────────┐
│  Scope Definition │  Define investigation boundaries
│  (line, product,  │  (site, date range, product family)
│   date range)     │
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│  Analysis Plan    │  Determine which tools to call
│  (tool selection) │  and in what order
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│  Tool Execution   │  Execute approved tools:
│  (deterministic)  │  • get_production_runs
│                   │  • get_quality_tests
│                   │  • get_kpi_summary
│                   │  • get_defect_pareto
│                   │  • get_supplier_lot_comparison
│                   │  • get_shift_normalised_comparison
│                   │  • get_process_parameter_comparison
│                   │  • get_maintenance_context
│                   │  • find_similar_deviations
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│  Evidence         │  Register source records
│  Collection       │  that support each finding
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│  Brief Generation │  Structured output:
│  (schema-valid.)  │  facts, hypotheses,
│                   │  contributing factors,
│                   │  similar cases, data gaps,
│                   │  prohibited decisions
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│  Zod Validation   │  Verify brief matches
│                   │  InvestigationBriefSchema
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│  Human Review     │  MANDATORY
│  (approve/reject/ │  before brief becomes
│   revise)         │  "reviewed"
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│  Audit Trail      │  Immutable log of
│                   │  everything above
└──────────────────┘
```

## 3. Approved Tools

| Tool | Input | Output | Deterministic? |
|------|-------|--------|----------------|
| get_production_runs | lineId, dateRange | Run records | ✅ Yes |
| get_quality_tests | runIds | Test results | ✅ Yes |
| get_kpi_summary | runs | Yield, FPY, scrap, rework | ✅ Yes |
| get_defect_pareto | tests | Category counts + % | ✅ Yes |
| get_supplier_lot_comparison | runs | Lot yield ranking | ✅ Yes |
| get_shift_normalised_comparison | runs | Shift-normalised rates | ✅ Yes |
| get_process_parameter_comparison | runIds | OOR counts by param | ✅ Yes |
| get_maintenance_context | lineId | Maintenance events | ✅ Yes |
| find_similar_deviations | deviation | Similar closed cases | ✅ Yes |

## 4. Prohibited Actions

The AI agent will refuse to:

- Release or reject product
- Close a deviation
- Approve or reject CAPA
- Modify manufacturing parameters
- Execute arbitrary SQL
- Execute shell commands
- Make autonomous regulated decisions
- Present unsupported claims as facts
- Describe correlation as confirmed causation

## 5. Safety Guardrails

### Input
- Question is checked against prohibited keyword list
- Maximum question length enforced
- Scope is bounded to specific lines and date ranges

### Processing
- Only approved tools can be called
- Each tool call is logged with inputs, outputs, duration
- Tool timeout prevents runaway execution
- Evidence must reference real database records

### Output
- Brief is validated against Zod schema
- Facts must have evidence IDs
- Confidence is not described as probability of root cause
- Prohibited decisions are always listed
- Limitations are always shown

## 6. Fallback Strategy

When `GEMINI_API_KEY` is not set:

1. All tools execute identically (they're deterministic code)
2. Brief assembly uses template-based construction
3. `isDemoFallback: true` is set on the analysis run
4. UI shows "Demo Fallback" badge
5. Audit trail still records all tool calls and evidence

This ensures the demo works perfectly without any external API dependency.

## 7. Model and Prompt Versioning

Every analysis run records:
- `modelName`: e.g., "gemini-2.0-flash" or "deterministic-fallback"
- `modelVersion`: Specific API version
- `promptVersion`: Prompt template version (e.g., "v1.0.0")
- `totalTokensUsed`: Token consumption (null for fallback)
- `latencyMs`: End-to-end processing time

This enables reproducibility analysis and model drift detection.
