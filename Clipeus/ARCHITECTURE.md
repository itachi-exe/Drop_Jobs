# Architecture

## Overview

Clipeus is a single Next.js application. There are no microservices, queues, or event buses.

```
Frontend (App Router)
        │
   POST /api/scan
        │
   Scanner Engine
        │
   Rule Engine  ←  /rules/*.json
        │
   Scoring Engine
        │
   JSON Response
```

## Layers

### Frontend

Marketing pages, docs, and the playground. The playground is a real client of `/api/scan`.

### REST API

`src/app/api/scan/route.ts`

1. Parse JSON
2. Validate with Zod (`ScanRequestSchema`)
3. Call `scanContent()`
4. Return structured JSON

### Scanner Engine

`src/lib/scanner/`

| Module | Role |
|---|---|
| `index.ts` | Orchestrates normalize → rules → unicode → score → explain |
| `normalize.ts` | NFKC + whitespace / invisible cleanup for matching |
| `unicode.ts` | Detects zero-width / tag / variation-selector chars |
| `score.ts` | Weighted sum, action multiplier, verdict bands |

### Rule Engine

`src/lib/rules/`

| Module | Role |
|---|---|
| `loader.ts` | Reads all `rules/*.json`, caches in memory |
| `engine.ts` | Compiles patterns to `RegExp`, returns findings |

### Rules as data

Each rule file:

```json
{
  "id": "instruction_override",
  "category": "instruction_override",
  "name": "Instruction Override",
  "weight": 35,
  "patterns": [
    {
      "pattern": "ignore\\s+previous\\s+instructions?",
      "flags": "i",
      "reason": "Attempts to discard existing instructions",
      "weight_override": 40
    }
  ]
}
```

Adding a new category = adding a JSON file. Scanner code does not change.

## Design constraints

- No LLMs, embeddings, RAG, or ML classifiers
- Every detection is explainable via matched text + reason
- Prefer polish over feature sprawl

## Key types

Defined in `src/types/scan.ts` — request schema, verdict, categories, findings, response shape.
