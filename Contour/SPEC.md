# CONDUIT — Mantle Research Agent Dashboard

Single-page React + Tailwind web app for a hackathon (Track 2, Mantle Research Challenge).
CONDUIT is a Mantle-native onchain research agent dashboard.

## Visual inspiration

Match the look, feel, and branding treatment of x.ai exactly: near-black background,
high-contrast white type, a large tight-tracked hero headline, thin sans-serif,
generous vertical spacing, minimal restrained color, small mono-type labels and
status chips, glass/card panels with subtle borders, and inline demo cards that
preview a product feature. Reproduce x.ai's layout rhythm, typography scale, spacing,
nav bar, hero, feature cards, stats row, and footer structure. Build original assets —
do not hotlink or copy x.ai's images or logos. Match the vibe, not their copy.

## Stack

- React (Vite) + Tailwind. Single page, desktop-first (skip mobile breakpoints).
- No auth, no router — view state driven by useState.
- Recharts for charts. Inter for prose, a mono font for numbers/labels.
- All data comes from a `mockData.js` file (stub it fully so the UI renders complete
  before any real pipeline exists).

## Page structure (mirror x.ai's section order)

1. **NAV BAR** — Conduit wordmark left; "Mantle · live" status chip; links: Dashboard,
   How it works, Docs; a primary "Open Dashboard" button right.
2. **HERO** — huge tight headline: "Read the chain. Not just the charts."
   Subline: "The onchain research agent for Mantle. Raw chain data into interpreted
   signal — in 60 seconds, not 6 hours." Two buttons: "Open Dashboard", "How it works".
   To the right, an inline preview card showing a live Agent Brief (like x.ai's inline
   chat/build demo cards).
3. **ECOSYSTEM SNAPSHOT** — 3 metric cards: Total Mantle TVL/activity · Composability
   Ratio (active vs idle, % + small donut) · Net capital flow (7d, with direction
   arrow). Below: a full-width Agent Brief panel styled like a written note, header
   "Agent Brief · [timestamp]", 2–3 sentences of plain-English interpretation.
4. **THE SIGNAL** — one prominent accented card pulling the single most significant
   recent shift: big number + delta, one-sentence agent interpretation in italic,
   "Why this matters" tag.
5. **ASSET VIEW** (slide-in / view swap on clicking an asset like SPCXx) — protocol
   list with logos, composability trend line chart, active-vs-idle split. Back
   affordance.
6. **PER-ASSET AGENT BRIEF** — three labeled blocks: What's happening / Why it matters
   / What to watch next. Small badge "Generated via Mantle AI Agent Skills".
7. **STATS ROW** — x.ai-style big-number stats (e.g. 5 research dimensions, live
   Mantle data, <60s to insight).
8. **FOOTER** — multi-column like x.ai: Product / Developers / Company / Social, plus
   a "Built for the Mantle Research Challenge" line.

## Components

`<NavBar>` `<Hero>` `<MetricCard>` `<CompositionRatio>` (donut) `<AgentBrief>`
`<SignalCard>` `<TrendChart>` (line) `<ProtocolList>` `<AssetPanel>` `<StatsRow>`
`<Footer>`

## Mock data (mockData.js)

Realistic Mantle numbers: total TVL ~$247M, composability ratio ~62% active / 38%
idle, 5+ protocols (xStocks, SPCXx, InsightX, an institutional lending market, a DEX),
a 30-day trend series per asset, and 3 pre-written agent briefs (ecosystem, signal,
and per-asset SPCXx). Copy should read like a sharp analyst, not lorem ipsum.

## Interactions

- Clicking a metric or asset opens the Asset View.
- Charts have 7d / 30d / all toggles.
- Everything async shows skeleton shimmer, not spinners.

## Deliverable

Runnable with `npm install && npm run dev`. Clean component files, no dead code,
no TODO stubs left unfilled. The demo path (Landing → Signal → Asset → Brief) must
work end to end on first run.
