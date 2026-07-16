# AGENT_CONTEXT.md

> **For AI coding agents.** Read this first. You can continue development without prior chat history.

## Project overview

**Clipeus** is a hackathon MVP security gateway that analyzes text for prompt injection / manipulation **before** an AI crypto agent takes an action. It returns a risk report. It does **not** block or decide.

Hackathon: **OKX.AI Genesis**.

Repo package name: `clipeus`

## Vision

One problem, exceptionally well: *deterministic, explainable pre-action scanning for agent-bound text.*

## Goals

- Fast, local, regex + heuristic detection
- Beautiful Mainframe-inspired dark UI
- Real playground (no mocks)
- Easy rule extension via JSON files
- Handoff-ready documentation

## Non-goals

- LLMs, OpenAI/Gemini/Claude APIs for detection
- RAG, embeddings, vector DBs, ML classifiers
- Microservices, queues, event buses
- Blocking/enforcing actions inside this app

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js App Router |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 + custom glass utilities |
| UI primitives | Hand-rolled shadcn-style (`Button`, `Card`, `Badge`) |
| Motion | Framer Motion (minimal) |
| Icons | Lucide |
| Validation | Zod |
| Detection | Regex + Unicode heuristics + weighted scoring |

## Folder structure

```
/
├── rules/                      # Detection rules (JSON). Auto-loaded.
├── samples/requests|responses  # Example API payloads
├── public/
├── src/
│   ├── app/
│   │   ├── page.tsx            # Home
│   │   ├── playground/         # Live scanner UI
│   │   ├── docs/               # API docs page
│   │   ├── architecture/
│   │   ├── about/
│   │   ├── not-found.tsx
│   │   ├── layout.tsx
│   │   ├── globals.css
│   │   └── api/scan/route.ts   # POST /api/scan
│   ├── components/
│   │   ├── ui/                 # button, card, badge
│   │   ├── layout/             # navbar, footer
│   │   ├── home/               # hero, sections, demo
│   │   └── playground/         # playground client
│   ├── lib/
│   │   ├── scanner/            # orchestrator, normalize, unicode, score
│   │   ├── rules/              # loader, engine
│   │   └── utils/cn.ts
│   └── types/scan.ts           # Zod schemas + domain types
├── AGENT_CONTEXT.md
├── README.md · INSTALL.md · API.md · ARCHITECTURE.md · ROADMAP.md · CONTRIBUTING.md
```

## Architecture (scan path)

1. Client `POST /api/scan` with `{ content, context_type?, action_pending? }`
2. Zod validates via `ScanRequestSchema`
3. `scanContent()`:
   - NFKC-normalize content
   - `loadRules()` → all `rules/*.json`
   - `runRuleEngine()` → `Finding[]`
   - `detectInvisibleUnicode()` on **original** content → may add finding
   - `scoreFindings()` → risk 0–100, verdict, confidence
   - Build explanation + flagged segments
4. Return JSON

## Rule engine

- Rules live **only** in `/rules/*.json`
- Loader caches in memory (`clearRuleCache()` available)
- Pattern object: `{ pattern, flags?, reason, weight_override? }`
- Engine forces `g` + `i` flags
- Invalid regex patterns are skipped (do not crash the scan)

### Adding a rule

1. Create JSON in `/rules`
2. If new category slug: extend `DetectionCategory` in `src/types/scan.ts`
3. Verify in playground — **no scanner code changes required** for existing categories

## Scoring

- Sum of unique finding weights
- Action multipliers (`transfer_funds` 1.2, `release_payment` 1.15, etc.)
- Cap at 100
- Bands: 0–30 clean · 31–69 suspicious · 70–100 high_risk

## API contract

See `API.md`. Core response fields: `risk_score`, `verdict`, `categories`, `flagged_segments`, `explanation`, plus `confidence`, `findings_count`, `scan_ms`.

## UI structure

| Route | Purpose |
|---|---|
| `/` | Marketing: hero → problem → why → how → architecture → categories → live demo → API → features → FAQ |
| `/playground` | Real scanner |
| `/docs` | API reference |
| `/architecture` | Pipeline explanation |
| `/about` | Product + hackathon context |
| 404 | `not-found.tsx` |

## Design philosophy

Inspired by **Mainframe** / dark.design aesthetic — not a copy:

- Near-black canvas, subtle grid fade, teal accent (`#5eead4`)
- Glass panels, narrow-ish content rhythm, premium restraint
- Typography: **Sora** (display) + **IBM Plex Sans** / **Mono**
- Motion: light fade/slide only — no flashy effects
- Polish over feature count

## Coding conventions

- Meaningful names; focused functions; no clever abstractions
- Comments only for non-obvious intent
- Prefer readability
- Keep modules small — avoid giant files
- Client components only when needed (`"use client"`)

## Naming

- Files: kebab-case (`playground-client.tsx`)
- Components: PascalCase
- Categories / API enums: snake_case
- Rule IDs: snake_case matching filename stem when possible

## Current implementation status

**Complete MVP:**

- Frontend pages (home, playground, docs, architecture, about, 404)
- Working scanner + rule engine + scoring
- Live playground + home demo (real API)
- Docs set including this file
- Sample requests/responses
- Eleven rule files covering required categories

## Remaining work (optional polish / roadmap)

- MCP tool server wrapper
- Golden fixture test suite
- Rate limiting / API keys for hosted use
- Rule authoring CLI

See `ROADMAP.md`.

## Extension points

| Want… | Touch… |
|---|---|
| New detection pattern | `rules/*.json` |
| New category type | `types/scan.ts` + new rule file |
| Different scoring bands | `lib/scanner/score.ts` |
| New action multipliers | `ACTION_MULTIPLIERS` in `score.ts` |
| API fields | `types/scan.ts` + `scanner/index.ts` + docs |
| New page | `src/app/<route>/page.tsx` |

## Files that should not be modified carelessly

- `src/types/scan.ts` — API contract center
- `src/lib/scanner/index.ts` — orchestration; keep explainable
- `src/app/api/scan/route.ts` — public interface
- Rule JSON schemas — breaking shape breaks loader silently (invalid files skipped)

## Known limitations

- Pattern matching can false-positive on security discussions that *quote* attack phrases
- English-centric regex
- Invisible Unicode finding uses a summarized segment, not every index
- In-memory rule cache; new files need process restart in prod (dev HMR usually fine after restart)
- Not a substitute for wallet confirmations / human approval

## Decisions made

1. **No ML/LLM detection** — explainability + hackathon constraint
2. **Advise-only** — product never blocks
3. **Rules as JSON files** — extend without code changes
4. **Single Next.js app** — no microservice sprawl
5. **Hand-rolled UI primitives** — minimal deps, shadcn-like API
6. **Teal accent on black** — derived from dark AI infrastructure aesthetic, not a novel purple/cream theme
7. **Action-aware scoring** — mild multipliers only; text findings remain primary signal
8. **Confidence is heuristic** — based on finding/category counts, not ML

## How to run

```bash
npm install
npm run dev
```

## When in doubt

Choose polish over new features. Keep detections explainable. Keep the architecture boring.
