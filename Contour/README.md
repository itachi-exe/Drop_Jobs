# Conduit

The onchain research agent for Mantle — built for Track 2, Mantle Research
Challenge. Reads live Mantle chain data, ranks the most significant weekly
shifts, and has an LLM write the interpretation at request time. Nothing on
the default path is hardcoded or pre-written.

## Run it

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. The dashboard renders real Mantle data on
first load with zero configuration — no API key required for that part.

To also see live agent briefs (not the honest "agent unavailable" state):

```bash
cp .env.example .env.local
# put a real key from https://console.anthropic.com/settings/keys into
# ANTHROPIC_API_KEY
npm run dev
```

## Architecture

Four layers, in `lib/` + `app/api/`:

1. **Data layer** (`lib/mantle.js`, `lib/defillama.js`, `lib/snapshot.js`)
   — `lib/mantle.js` reads Mantle mainnet directly over RPC via `viem`
   (chain ID 5000, public endpoint, no key needed): latest block number,
   timestamp, gas price. `lib/defillama.js` pulls real chain-level Mantle
   TVL history and, for each protocol in `lib/protocols.js`, its real
   **per-chain** historical TVL — not DefiLlama's top-level `change_7d`,
   which is computed across a protocol's entire multichain footprint and
   would misrepresent Mantle-specific health for something like a
   multichain lending market. `lib/snapshot.js` composes these into one
   schema, cached 60s in-memory (`lib/cache.js`) so repeat loads are fast
   without hammering the upstream APIs on every request.

   Tracked protocols are six real, near-native (≤2 chain) Mantle protocols
   verified against the DefiLlama API before being hardcoded into the
   registry: Merchant Moe, Agni Finance, Fluxion Network (Dexs), INIT
   Capital, Lendle (Lending), and Mantle Index Four Fund (RWA).

2. **Signal layer** (`lib/signals.js`) — for each protocol, computes the 7d
   TVL delta and scores it by `magnitude × unusualness`, where unusualness
   is that delta measured against the protocol's *own* recent daily
   volatility (stdev of daily % returns from its live 90-day series, scaled
   to a weekly window). A big protocol drifting 1% doesn't rank above a
   small protocol swinging 3x its typical week. Also computes a
   composability ratio (active-category TVL vs. passive-category TVL,
   using DefiLlama's own category taxonomy — Dexs/Lending count as
   actively deployed, RWA counts as passively held) and net 7d capital flow
   across the tracked set.

3. **Agent layer** (`lib/agent.js`, `app/api/brief/route.js`) — takes the
   live ranked signals and calls the Anthropic API (`claude-sonnet-4-5`) at
   request time to write the brief. Three brief types: ecosystem summary,
   single-sentence signal interpretation, and a 3-section per-asset brief
   (what's happening / why it matters / what to watch). If
   `ANTHROPIC_API_KEY` is missing or the call fails, the API returns a
   real error and the UI shows it honestly (`⚠ Agent call failed: ...`) —
   it never substitutes fake copy.

   **On Mantle AI Agent Skills:** the brief mentions this as a named
   integration. We looked for a public SDK/API for a research-brief-writing
   skill and didn't find one as of this build (2026-07-02) — only an
   unrelated third-party "Mantle AI" product and the Turing Test
   Hackathon's Byreal Skills CLI for trading agents, neither of which fits
   this use case. `callAgentSkill()` in `lib/agent.js` is the single,
   isolated call site — swap its body for the real thing once
   credentials/docs exist, nothing else needs to change.

4. **Surface layer** (`app/page.jsx` + `components/`) — a client component
   that fetches `/api/snapshot` and `/api/signal` on mount, then fires the
   agent calls once live data is in. Loading state is skeleton shimmer, not
   spinners; errors are shown inline, not swallowed.

**Chat** (`components/ResearchChat.jsx`, `app/api/chat/route.js`) — a
freeform research chat on top of the same pipeline, reachable via "Open
Chat" in the nav or the hero's live brief card. Every turn is answered by a
real, token-streamed Anthropic call (`client.messages.stream()`, piped into
a `ReadableStream` response) whose system prompt embeds the exact same live
snapshot/signal data as the dashboard — the model is explicitly told to
refuse rather than guess about protocols, chains, or predictions outside
that tracked set. Each agent reply is tagged with a topic label (e.g.
"Agni Finance", "Composability", "Signal") determined deterministically by
matching the question against the real protocol registry — not asked of
the LLM — so the label can't drift from what the answer is actually
grounded in. Streaming errors (e.g. no/invalid API key) are appended into
the stream as visible text and rendered as an inline error bubble; there is
no fallback canned response.

`mockData`-shaped fallback (`lib/fallbackData.js`) is used **only** if a
live snapshot fetch fails and there's no stale cache to serve instead — the
response is tagged `source: "fallback"` and the UI shows a visible banner.
Default path is always live.

## Endpoints

- `GET /api/snapshot` — raw live data: ecosystem TVL, per-protocol TVL +
  90d trend, RPC heartbeat.
- `GET /api/signal` — ranked signals, composability ratio, net flow,
  computed from the snapshot.
- `POST /api/brief` — `{ type: "ecosystem" | "signal" | "asset", slug? }`
  → calls the LLM live, returns the generated text.
- `POST /api/chat` — `{ messages: [{ role, content }, ...] }` → streams a
  live LLM reply as plain text; response header `X-Research-Label` carries
  the deterministic topic label for the turn.

## Stack

Next.js 16 (App Router) + Tailwind v4 + Recharts + viem + `@anthropic-ai/sdk`.
