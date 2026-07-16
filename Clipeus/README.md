# Clipeus

> Security gateway for AI crypto agents — detect prompt injection before financial actions.

Built for **OKX.AI Genesis Hackathon**.

## What it does

Clipeus receives text from an AI agent **before** the agent acts. It scans for prompt injection and manipulation attempts, then returns:

- Risk score (0–100)
- Verdict (`clean` · `suspicious` · `high_risk`)
- Detection categories
- Highlighted flagged segments
- Human-readable explanation

It **never blocks** and **never decides**. It only analyzes and reports.

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Try the playground at `/playground`, or call the API:

```bash
curl -X POST http://localhost:3000/api/scan \
  -H "Content-Type: application/json" \
  -d @samples/requests/high_risk_injection.json
```

## Stack

- Next.js (App Router) · TypeScript · Tailwind CSS
- Zod · Framer Motion · Lucide
- Rule-based detection (regex + heuristics — no LLMs)

## Docs

| File | Purpose |
|---|---|
| [INSTALL.md](./INSTALL.md) | Install & run |
| [API.md](./API.md) | REST reference |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | System design |
| [ROADMAP.md](./ROADMAP.md) | Future work |
| [CONTRIBUTING.md](./CONTRIBUTING.md) | How to contribute |
| [AGENT_CONTEXT.md](./AGENT_CONTEXT.md) | AI agent handoff |

## License

MIT — hackathon submission.
