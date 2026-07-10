# Nami (波)

Personal, local-first trading journal and portfolio dashboard styled after
TraderWaves dark mode. Single user, no auth, no deploy — runs on localhost.

**Core loop:** log trade → dashboard updates → review analytics → journal notes.

## Quick start

```bash
npm install
npm run dev      # http://localhost:3777
```

First run auto-creates the SQLite database at `data/nami.db` (gitignored).
With no trades yet, use **Load demo data** on the empty state or in Settings
to seed ~60 deterministic trades over the past 90 days.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server on port 3777 |
| `npm run build` | Production build (zero-TS-error gate) |
| `npm run start` | Serve the production build on port 3777 |
| `npm test` | Vitest suite (metrics, validation, CSV round-trip, seed) |

## Pages

The sidebar is grouped into **Workspace / Intelligence / Network / Markets / Tools**:

- **/** — Dashboard (Workspace): KPI row, equity curve, WaveScore radar,
  performance panel (period returns, risk, capital flows), day/trade win-streaks,
  monthly PnL calendar (day click drills into that day's journal), recent trades.
- **/journal** (Workspace) — Open positions, filterable/sortable trades table,
  add/edit slide-over drawer with live PnL preview.
- **/analytics** (Intelligence) — Cumulative PnL, PnL by symbol/strategy,
  weekday/hour performance, duration-vs-profit scatter, R-multiple histogram,
  long/short split.
- **/leaderboard** (Network) — your strategies and symbols ranked by net PnL
  with win rate and profit factor.
- **/markets** (Markets) — per-asset-class performance cards and a per-symbol
  table with long/short bias bars; symbols link to their live chart.
- **/charts** (Markets) — live candles via TradingView Lightweight Charts in
  newspaper style (white bg, black/white candles), data proxied through
  `/api/candles` (Binance + Yahoo Finance, 60s cache, 30s auto-refresh).
  Index pills (NASDAQ / S&P 500 / DOW) + your traded symbols + free search.
  **The one online-only page** (SPEC §7.10 amendment); falls back when offline.
- **/calculator** (Tools) — position-size / R-multiple calculator (balance
  prefilled from settings, 1R/2R/3R targets).
- **/settings** (Tools) — Account name, starting balance, currency, CSV
  export/import, demo seed, danger zone.

All views respect the topbar date-range pills (`7D / 30D / 90D / YTD / ALL`,
persisted in `?range=`).

## Stack

Next.js 15 (App Router) + TypeScript, Tailwind CSS, Recharts, better-sqlite3,
Vitest, lucide-react, Inter + Fira Code via `next/font`, TradingView
Lightweight Charts. Fully offline except `/charts`, which pulls live candles
from Binance/Yahoo Finance through `/api/candles`.

## Telegram agent

A personal AI assistant (Claude Opus 4.8) wired into the journal, in [agent/](agent/):

- **Log trades by chat** — describe a trade, it parses the fields, you tap
  ✅ Save before anything is written. Close open positions the same way.
- **Trade reviews & mistake-finding** — critiques trades against the TTrades
  methodology (bias, CISD confirmation, protected-swing stops, liquidity
  targets, kill zones), grounded in a scraped knowledge base of ~96 free
  ttrades.com Education Center articles + the TTFM indicator docs.
- **Live market reads** — pulls candles through `/api/candles`.

Setup (one time):

```bash
cp agent/.env.example .env    # fill in bot token (@BotFather), your Telegram
                              # user id (@userinfobot) and ANTHROPIC_API_KEY
npm run agent:learn           # scrape/refresh the ttrades.com knowledge base
npm start &                   # Nami must be running (the agent talks to its API)
npm run agent                 # start the bot (long polling — no public server)
```

The bot answers only your Telegram user id. Knowledge base and `.env` stay
out of git.

## Design notes

Dark-only TraderWaves palette: bg `#050711`, surfaces `#141925`, accent
`#1B92FF`. Profit is **azure blue**, losses red — no green anywhere, matching
the reference. Full spec in [SPEC.md](SPEC.md).
