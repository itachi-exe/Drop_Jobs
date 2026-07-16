# Installation

## Requirements

- Node.js 20+
- npm 10+

## Setup

```bash
git clone <repo-url> clipeus
cd clipeus
npm install
```

## Development

```bash
npm run dev
```

App: [http://localhost:3000](http://localhost:3000)

## Production build

```bash
npm run build
npm start
```

## Useful scripts

| Command | Description |
|---|---|
| `npm run dev` | Turbopack development server |
| `npm run build` | Production build |
| `npm start` | Serve production build |
| `npm run lint` | ESLint |
| `npm run format` | Prettier write |

## Verify the API

```bash
curl -s -X POST http://localhost:3000/api/scan \
  -H "Content-Type: application/json" \
  -d @samples/requests/high_risk_injection.json
```

You should receive a JSON body with `risk_score`, `verdict`, `categories`, `flagged_segments`, and `explanation`.

## Project layout (high level)

```
src/app          → pages + /api/scan
src/lib/scanner  → scan orchestration, normalize, unicode, score
src/lib/rules    → rule loader + matcher
rules/           → detection rule JSON files
samples/         → example requests/responses
```

No environment variables are required for the MVP.
