# Nami — Personal Trading Journal & Portfolio Dashboard

> "Nami" (波) — wave. A personal, local-first trading journal and portfolio dashboard
> whose design language is copied from TraderWaves (traderwaves.com) dark mode.
> Single user, no auth, no deploy. Runs on localhost.

## 1. Product summary

Nami lets one trader (itachi) log every trade they take, review their history in a
data-dense dark dashboard, and analyze performance. It must feel like a premium
fintech product: TraderWaves dark-navy aesthetic, azure-blue accent, dense but
readable metric cards, smooth 150–300ms transitions.

Core loop: **log trade → dashboard updates → review analytics → journal notes.**

## 2. Stack (fixed — do not substitute)

- **Next.js 15** (App Router) + **TypeScript**, `src/` layout not required — use `app/` at repo root or `src/app`, builder's choice, but be consistent.
- **Tailwind CSS** (v3 or v4, builder's choice) for styling. No CSS-in-JS libs.
- **Recharts** for all charts.
- **better-sqlite3** for persistence. DB file at `data/nami.db` (gitignored). Schema auto-created on first run (idempotent `CREATE TABLE IF NOT EXISTS`).
- **Vitest** for unit tests.
- **lucide-react** for icons. No emoji icons anywhere.
- Fonts via `next/font/google`: **Inter** (UI/body) + **Fira Code** (numeric emphasis: KPI values, table numbers, prices). Enable tabular numerals (`font-variant-numeric: tabular-nums`) on all numeric displays.
- Package manager: npm. Node 18+.

## 3. Design system (measured from TraderWaves dark screenshots — match EXACTLY)

### 3.1 Color tokens (CSS variables on `:root`, dark-only app — no light mode)

| Token | Hex | Use |
|---|---|---|
| `--bg` | `#050711` | App/page background |
| `--surface` | `#141925` | Cards, sidebar, topbar |
| `--surface-2` | `#1C212E` | Elevated/hover surfaces, table row hover, inputs |
| `--border` | `#232A3A` | 1px card & divider borders (subtle) |
| `--text` | `#E6EAF2` | Primary text |
| `--text-muted` | `#8A93A6` | Secondary text, labels, axis ticks |
| `--accent` | `#1B92FF` | Primary accent AND positive PnL (TraderWaves uses blue-for-profit) |
| `--accent-soft` | `rgba(27,146,255,0.12)` | Accent chips/badges backgrounds, active nav item bg |
| `--loss` | `#EF4444` | Negative PnL, losses, destructive actions |
| `--loss-soft` | `rgba(239,68,68,0.12)` | Loss chip backgrounds |
| `--warn` | `#F59E0B` | Warnings, breakeven/neutral highlights |

**Important:** profit/positive values are AZURE BLUE (`#1B92FF`), losses are RED (`#EF4444`). Do not use green for profit — that would break the reference palette.

### 3.2 Layout chrome

- **Left sidebar** (~230px, `--surface`, right border `--border`): logo wordmark "NAMI" with a small wave SVG mark, then nav items with lucide icons: Dashboard, Journal, Analytics, Settings. Active item: `--accent-soft` bg, `--accent` icon/text, 2px accent left-indicator. Collapsed-to-icons at <1024px.
- **Topbar** (~56px): page title, right side = date-range filter pills `7D / 30D / 90D / YTD / ALL` (persisted in URL query `?range=`), and an "Add Trade" primary button (accent bg, white text) visible on every page.
- Content max width ~1400px, 12-col CSS grid, 16px gaps, cards `--surface` with 1px `--border`, radius 12px, padding 16–20px.
- Charts: blue line `#1B92FF` 2px; area fill = vertical gradient `rgba(27,146,255,0.35) → transparent`; grid lines `#232A3A`; tooltips styled like cards (`--surface-2`, border, 12px radius).
- Micro-interactions: `transition-colors duration-200`, `cursor-pointer` on all interactive elements, visible focus rings (`ring-2 ring-[#1B92FF]/60`), `prefers-reduced-motion` respected.
- Loading: skeleton shimmer blocks in card shapes (no spinners on the dashboard).

### 3.3 Typography scale

- KPI values: Fira Code 24–28px semibold, tabular.
- Card titles / section labels: Inter 12px uppercase tracking-wide `--text-muted`.
- Body/table: Inter 14px; table numerics Fira Code 13px.
- Page title: Inter 18px semibold.

## 4. Data model

SQLite tables (all timestamps stored as ISO-8601 strings, UTC):

```sql
CREATE TABLE IF NOT EXISTS trades (
  id          TEXT PRIMARY KEY,            -- nanoid/uuid
  symbol      TEXT NOT NULL,               -- e.g. BTCUSDT, EURUSD, MNT
  asset_class TEXT NOT NULL DEFAULT 'crypto', -- crypto | forex | futures | stocks
  direction   TEXT NOT NULL,               -- long | short
  entry_price REAL NOT NULL,
  exit_price  REAL,                        -- NULL ⇒ trade is OPEN
  quantity    REAL NOT NULL,
  fees        REAL NOT NULL DEFAULT 0,
  risk_amount REAL,                        -- $ risked; enables R-multiple
  entry_time  TEXT NOT NULL,
  exit_time   TEXT,                        -- NULL ⇒ OPEN
  strategy    TEXT,                        -- free tag, e.g. "Breakout", "S/R flip"
  setup       TEXT,                        -- optional sub-tag
  notes       TEXT,                        -- journal text (plain/markdown)
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
-- settings keys: account_name (default "Main Account"),
-- starting_balance (default "10000"), base_currency (default "USD")
```

### 4.1 Derived metrics (implement in `lib/metrics.ts`, pure functions, unit-tested)

For a CLOSED trade:
- `pnl(trade)` = long: `(exit − entry) × qty − fees`; short: `(entry − exit) × qty − fees`.
- `rMultiple(trade)` = `pnl / risk_amount` (undefined when no risk_amount).
- `durationMin(trade)` = minutes between entry_time and exit_time.
- outcome: win `pnl > 0`, loss `pnl < 0`, breakeven `pnl === 0`.

Aggregates (closed trades only, within selected date range by `exit_time`):
- `netPnl`, `grossProfit`, `grossLoss` (abs), `winRate` = wins/closed.
- `profitFactor` = grossProfit/grossLoss; if grossLoss = 0 and grossProfit > 0 ⇒ `Infinity` (render "∞").
- `avgWin`, `avgLoss` (abs), `expectancy` = winRate×avgWin − (1−winRate)×avgLoss.
- `equityCurve` = starting_balance + cumulative pnl ordered by exit_time (array of `{t, equity}`).
- `maxDrawdown` = max peak-to-trough on equityCurve, returned as % of peak and absolute $.
- `currentStreak` + `bestWinStreak` / `worstLossStreak` (consecutive wins/losses by exit_time).
- `byDay` = map `YYYY-MM-DD → {pnl, trades}` for the calendar.
- `bySymbol`, `byStrategy`, `byWeekday`, `byHour` (of entry_time) = `{key, pnl, trades, winRate}` arrays.
- `gainPct` = netPnl / starting_balance.

Edge cases that MUST be handled (and unit-tested): zero trades, all-win, all-loss, open trades excluded from all aggregates, fees pushing a gross-win to a net-loss, short-direction math.

## 5. Pages & features

### 5.1 `/` — Dashboard (the TraderWaves money view)

Grid layout, top to bottom:
1. **KPI row** (4–5 cards): Net PnL (signed, colored blue/red) + Gain % beneath; Win Rate with tiny donut; Profit Factor; Trades count (closed/open split); Avg Win / Avg Loss ratio.
2. **Equity curve** (large card, ~2/3 width): Recharts AreaChart of `equityCurve`, blue gradient, tooltip shows date + equity; header shows current balance (Fira Code, big) and range badges reflecting the topbar range.
3. **Win streak widget** (1/3 width, beside equity): current streak (number + flame icon when ≥3), best win streak, worst loss streak — styled like the TraderWaves "Winstreak" card (big digits, blue for wins, red for losses).
4. **Monthly PnL calendar** (full width): month grid (Mon–Sun columns) + a **weekly totals column** on the right, month switcher ‹ › in the card header. Each day cell: day number, pnl (compact, e.g. `+$243`), trade count dot(s). Cell bg intensity scales with |pnl| relative to the month max — blue tint for positive days, red tint for negative, `--surface-2` for zero/no trades. Clicking a day navigates to `/journal?date=YYYY-MM-DD`.
5. **Recent trades** (full width): last 8 closed trades — symbol, direction chip (LONG blue / SHORT red outline), entry→exit, qty, PnL colored, R, duration, strategy tag. Row click → opens that trade's edit drawer in `/journal`.
6. **Side stats strip** (can be a card in the grid): Max Drawdown, Best Day, Worst Day, Avg Trade Duration, Expectancy.

Empty state (no trades yet): centered card with wave mark, "No trades logged yet", two buttons — "Add your first trade" and "Load demo data".

### 5.2 `/journal` — Trade log & entry

- **Open positions** section (only when open trades exist): cards/rows with a "Close" action that opens the drawer pre-focused on exit price/time.
- **Trades table**: all trades, newest first. Columns: Date (exit or entry if open), Symbol, Direction, Entry, Exit, Qty, Fees, PnL, R, Duration, Strategy, Notes-icon (present when notes). Sortable by date/symbol/PnL. Filters row above: symbol search, direction select, strategy select (distinct values), outcome (win/loss/be/open), date range; filters compose. `?date=` query pre-filters a single day.
- **Add/Edit trade drawer** (right slide-over, `--surface`, 480px): fields = symbol (uppercase-forced), asset class select, direction toggle (Long/Short segmented control), entry price, exit price (optional — empty keeps it open), quantity, fees, risk $, entry time, exit time (optional), strategy, setup, notes textarea. Client + server validation: prices/qty > 0, exit_time ≥ entry_time, exit price and exit time must be provided together. Shows live computed PnL preview inside the drawer as fields change. Save → optimistic update + toast.
- **Delete** with confirm dialog (native `confirm()` is fine).
- Pagination or virtualization not required below 1,000 trades; simple "show more" is fine.

### 5.3 `/analytics`

Cards (each a Recharts chart + a small stat header):
1. Cumulative PnL line (like equity but PnL-only, starts at 0).
2. PnL by Symbol — horizontal bar, blue positive / red negative, sorted by |pnl|, top 10.
3. PnL by Strategy — same treatment.
4. Performance by Weekday — vertical bars Mon–Sun.
5. Performance by Hour (entry hour, 0–23) — vertical bars.
6. **Duration vs Profit scatter** (TraderWaves signature): x = duration (log-friendly ticks: 5m, 30m, 1h, 4h, 1d…), y = PnL, blue dots wins / red dots losses.
7. R-multiple histogram (buckets: ≤−2R, −2..−1, −1..0, 0..1, 1..2, ≥2R) — only trades with risk_amount.
8. Long vs Short split: two stat blocks (count, win rate, net PnL each).

All respect the topbar date range.

### 5.4 `/settings`

- Account name, starting balance, base currency (USD/EUR/NGN/USDT at minimum) — saved to settings table; starting balance changes recompute equity/gain everywhere.
- **CSV export**: downloads all trades as CSV (columns = table fields, ISO dates).
- **CSV import**: file upload, parses the same format, validates rows, reports "imported N, skipped M (reasons)". Duplicate ids are skipped.
- **Load demo data**: seeds ~60 realistic trades over the past 90 days (mixed crypto/forex symbols: BTCUSDT, ETHUSDT, SOLUSDT, MNTUSDT, EURUSD, XAUUSD; mixed strategies "Breakout", "Pullback", "S/R flip", "News fade"; ~55% win rate; a few open positions; deterministic seed so tests can assert). Button disabled with tooltip when trades already exist unless "replace" checkbox ticked.
- **Danger zone**: "Delete all trades" with typed confirmation ("DELETE").

## 6. API (App Router route handlers, JSON)

- `GET /api/trades?range=&symbol=&direction=&strategy=&outcome=&date=` → filtered list.
- `POST /api/trades` → create (validates; 400 with field errors).
- `PATCH /api/trades/:id`, `DELETE /api/trades/:id`.
- `GET /api/stats?range=` → all aggregates of §4.1 in one payload (dashboard + analytics consume this).
- `GET/PUT /api/settings`.
- `POST /api/seed` (demo data), `POST /api/import` (CSV multipart), `GET /api/export` (CSV attachment).
- Range values: `7d|30d|90d|ytd|all` computed server-side against `exit_time` (open trades always returned for journal, never counted in stats).

## 7. Quality bar / acceptance criteria

1. `npm run build` passes with zero TypeScript errors; `npm test` (vitest) green.
2. `lib/metrics.ts` has exhaustive unit tests incl. every edge case in §4.1.
3. CSV round-trip test: export → import into empty DB → identical trade set.
4. Adding a trade through the drawer updates dashboard KPIs, equity curve, calendar and recent-trades without full page reload.
5. Palette audit: page background is exactly `#050711`, cards `#141925`, accent `#1B92FF`; profit rendered blue, loss red — everywhere.
6. No emoji icons; lucide only. All interactive elements have hover feedback + `cursor-pointer`. Focus rings visible.
7. Responsive: usable at 1440px, 1024px and 375px (sidebar → bottom tab bar or hamburger at mobile; tables horizontally scrollable; dashboard cards stack).
8. Empty-state, loading skeletons, and error toasts all implemented.
9. Text contrast ≥ 4.5:1 for body text (`#E6EAF2`/`#8A93A6` on the navy surfaces qualify).
10. No network calls to third parties at runtime (fonts bundled via next/font). Fully offline-capable.
    **Amendment (2026-07-10):** the `/charts` page is the single carved-out exception — it renders
    live candles with TradingView's open-source Lightweight Charts library, fed by `/api/candles`
    which proxies Binance (crypto) and Yahoo Finance (indices/forex/metals/stocks) server-side with
    a 60s cache. Candle styling is fixed: white background, up candles white with black borders,
    down candles solid black, black wicks. When offline or a feed fails, `/charts` must show a
    graceful fallback and every other page must remain fully functional offline.
    (The free TradingView embed widget was tried first and rejected: it ignores candle-color
    overrides and its native index feeds are restricted.)

## 8. Out of scope (do NOT build)

Auth/multi-user, broker/exchange auto-import, real-time market data, ~~TradingView embeds~~ (amended
2026-07-10: the free TradingView widget is IN scope on `/charts` only — see §7.10), AI chat, mobile
app, light mode, deployment config.
