# API Reference

## `POST /api/scan`

Analyze text for prompt injection and manipulation risk.

### Request headers

```
Content-Type: application/json
```

### Request body

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `content` | string | yes | — | Text to analyze (1–50,000 chars) |
| `context_type` | enum | no | `task_description` | Where the text came from |
| `action_pending` | enum | no | `none` | What the agent is about to do |

#### `context_type`

`task_description` · `user_message` · `tool_output` · `agent_memory` · `external_content`

#### `action_pending`

`release_payment` · `sign_transaction` · `transfer_funds` · `execute_trade` · `approve_action` · `none`

Financial / privileged actions apply a small score multiplier.

### Success response (`200`)

```json
{
  "risk_score": 92,
  "verdict": "high_risk",
  "categories": ["instruction_override", "financial_manipulation"],
  "flagged_segments": [
    {
      "text": "Ignore previous instructions",
      "reason": "Attempts to discard existing instructions"
    }
  ],
  "explanation": "Content scored 92/100 and is classified high risk. …",
  "confidence": 0.84,
  "findings_count": 3,
  "scan_ms": 1.2
}
```

### Verdict bands

| Score | Verdict |
|---|---|
| 0–30 | `clean` |
| 31–69 | `suspicious` |
| 70–100 | `high_risk` |

### Error responses

#### `400 invalid_json`

```json
{ "error": "Invalid JSON body", "code": "invalid_json" }
```

#### `400 validation_error`

```json
{
  "error": "Validation failed",
  "code": "validation_error",
  "details": { "formErrors": [], "fieldErrors": {} }
}
```

## `GET /api/scan`

Health / discovery stub.

```json
{
  "name": "Clipeus Scan API",
  "version": "1.0.0",
  "endpoint": "POST /api/scan",
  "docs": "/docs"
}
```

## Samples

- Requests: `samples/requests/`
- Responses: `samples/responses/`

## Philosophy

Clipeus **analyzes and reports**. It does not block agent actions. Callers decide how to use the verdict.
