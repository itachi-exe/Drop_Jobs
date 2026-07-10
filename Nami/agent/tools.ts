/**
 * Tools the Claude agent can call. Reads go straight to the Nami API;
 * writes (logging/closing trades) only stage a pending action — the bot
 * shows itachi a Confirm/Discard button and executes on Confirm.
 */
import { getDoc, searchKnowledge } from "./knowledge";

export const NAMI_API = process.env.NAMI_API ?? "http://localhost:3777";

/** Provider-neutral tool: JSON-schema args + an executor. Adapted per engine in llm.ts. */
export interface AgentTool {
  name: string;
  description: string;
  schema: Record<string, unknown>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  run: (input: any) => Promise<string>;
}

export interface PendingAction {
  kind: "create" | "close";
  summary: string;
  tradeId?: string; // for close
  payload: Record<string, unknown>;
}

/** One staged write per chat, awaiting the user's Confirm tap. */
export const pendingActions = new Map<number, PendingAction>();

async function api(pathname: string): Promise<unknown> {
  const res = await fetch(`${NAMI_API}${pathname}`);
  if (!res.ok) throw new Error(`Nami API ${res.status} on ${pathname} — is the Nami server running? (npm start)`);
  return res.json();
}

function clip(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max)}\n…[truncated]` : text;
}

export function buildTools(chatId: number) {
  const searchStrategy: AgentTool = {
    name: "search_strategy_knowledge",
    description:
      "Search itachi's strategy knowledge base (the full free TTrades education library: fractal model, CISD, daily bias, weekly profiles, SMT, liquidity, order blocks, protected swings, T-Spot, kill zones, projections...). ALWAYS use this before making claims about how the TTrades methodology works, and when reviewing a trade against the strategy rules.",
    schema: {
      type: "object" as const,
      properties: {
        query: {
          type: "string" as const,
          description: "Concepts to look up, e.g. 'CISD confirmation entry candle 3' or 'stop loss protected swing'",
        },
      },
      required: ["query"],
    },
    run: async (input: { query: string }) => {
      const docs = searchKnowledge(input.query, 3);
      if (docs.length === 0) return "No matching articles. Try different terms.";
      return docs
        .map((d) => `## ${d.title} (slug: ${d.slug})\n${clip(d.content, 5000)}`)
        .join("\n\n---\n\n");
    },
  };

  const readArticle: AgentTool = {
    name: "read_strategy_article",
    description:
      "Read one full article from the strategy knowledge base by its slug (slugs appear in the knowledge index and in search results).",
    schema: {
      type: "object" as const,
      properties: {
        slug: { type: "string" as const, description: "Article slug, e.g. 'understanding-the-change-in-state-of-delivery-cisd'" },
      },
      required: ["slug"],
    },
    run: async (input: { slug: string }) => {
      const doc = getDoc(input.slug);
      return doc ? clip(`# ${doc.title}\n\n${doc.content}`, 14000) : `No article with slug '${input.slug}'.`;
    },
  };

  const getStats: AgentTool = {
    name: "get_stats",
    description:
      "Get itachi's aggregate trading stats from Nami for a date range: net PnL, win rate, profit factor, streaks, drawdown, WaveScore, per-symbol/strategy/weekday/hour breakdowns, equity curve.",
    schema: {
      type: "object" as const,
      properties: {
        range: { type: "string" as const, enum: ["7d", "30d", "90d", "ytd", "all"], description: "Date range (default 30d)" },
      },
      required: [],
    },
    run: async (input: { range?: string }) => {
      const json = (await api(`/api/stats?range=${input.range ?? "30d"}`)) as { stats: Record<string, unknown> };
      const { equityCurve, durationScatter, byDay, ...rest } = json.stats as Record<string, unknown>;
      return JSON.stringify(rest); // drop the bulky series; aggregates are what matter here
    },
  };

  const getTrades: AgentTool = {
    name: "get_trades",
    description:
      "List itachi's trades from the Nami journal (newest first). Use filters to narrow. Returns full trade records incl. id, prices, times, risk, strategy, setup, notes.",
    schema: {
      type: "object" as const,
      properties: {
        range: { type: "string" as const, enum: ["7d", "30d", "90d", "ytd", "all"] },
        symbol: { type: "string" as const, description: "e.g. EURUSD" },
        outcome: { type: "string" as const, enum: ["win", "loss", "breakeven", "open"] },
        limit: { type: "integer" as const, description: "Max trades to return (default 10)" },
      },
      required: [],
    },
    run: async (input: { range?: string; symbol?: string; outcome?: string; limit?: number }) => {
      const params = new URLSearchParams();
      if (input.range) params.set("range", input.range);
      if (input.symbol) params.set("symbol", input.symbol);
      if (input.outcome) params.set("outcome", input.outcome);
      const json = (await api(`/api/trades?${params}`)) as { trades: unknown[] };
      return JSON.stringify(json.trades.slice(0, input.limit ?? 10));
    },
  };

  const getCandles: AgentTool = {
    name: "get_candles",
    description:
      "Get live OHLC candles (Binance for crypto, Yahoo for forex/indices/metals) for market analysis or to review price action around a trade. Symbols like BTCUSDT, EURUSD, XAUUSD, NAS100, SPX500, US30.",
    schema: {
      type: "object" as const,
      properties: {
        symbol: { type: "string" as const },
        interval: { type: "string" as const, enum: ["15m", "1h", "1d"], description: "Candle interval (default 1h)" },
        count: { type: "integer" as const, description: "How many recent candles (default 50, max 200)" },
      },
      required: ["symbol"],
    },
    run: async (input: { symbol: string; interval?: string; count?: number }) => {
      const json = (await api(
        `/api/candles?symbol=${encodeURIComponent(input.symbol)}&interval=${input.interval ?? "1h"}`,
      )) as { candles?: { time: number; open: number; high: number; low: number; close: number }[]; error?: string };
      if (!json.candles) return `No data for ${input.symbol}: ${json.error ?? "unknown error"}`;
      const n = Math.min(input.count ?? 50, 200);
      const rows = json.candles.slice(-n).map((c) => ({ t: new Date(c.time * 1000).toISOString().slice(0, 16), o: c.open, h: c.high, l: c.low, c: c.close }));
      return JSON.stringify(rows);
    },
  };

  const proposeTrade: AgentTool = {
    name: "propose_trade",
    description:
      "Stage a NEW trade for itachi's journal. This does NOT save — itachi gets a Confirm/Discard button. Parse his message into these fields (UTC ISO times; omit exit fields if the trade is still open). Use it whenever he describes a trade he took.",
    schema: {
      type: "object" as const,
      properties: {
        symbol: { type: "string" as const, description: "Uppercase, e.g. EURUSD, BTCUSDT" },
        asset_class: { type: "string" as const, enum: ["crypto", "forex", "futures", "stocks"] },
        direction: { type: "string" as const, enum: ["long", "short"] },
        entry_price: { type: "number" as const },
        exit_price: { type: "number" as const, description: "Omit if still open" },
        quantity: { type: "number" as const },
        fees: { type: "number" as const, description: "Default 0" },
        risk_amount: { type: "number" as const, description: "Risk in account currency (1R), if known" },
        entry_time: { type: "string" as const, description: "ISO-8601 UTC, e.g. 2026-07-10T09:30:00Z" },
        exit_time: { type: "string" as const, description: "ISO-8601 UTC; omit if still open" },
        strategy: { type: "string" as const, description: "e.g. Breakout, Pullback, S/R flip, News fade, Fractal Model" },
        setup: { type: "string" as const, description: "Short setup tag, e.g. 'C3 CISD + SMT'" },
        notes: { type: "string" as const },
      },
      required: ["symbol", "asset_class", "direction", "entry_price", "quantity", "entry_time"],
    },
    run: async (input: Record<string, unknown>) => {
      const payload = {
        fees: 0,
        exit_price: null,
        exit_time: null,
        risk_amount: null,
        strategy: null,
        setup: null,
        notes: null,
        ...input,
      };
      const summary = `${String(input.direction).toUpperCase()} ${input.symbol} @ ${input.entry_price}${input.exit_price ? ` → ${input.exit_price}` : " (open)"} · qty ${input.quantity}`;
      pendingActions.set(chatId, { kind: "create", summary, payload });
      return "Trade staged. Tell the user exactly what you parsed (all fields) and that they must tap ✅ Save to write it to the journal.";
    },
  };

  const closeTrade: AgentTool = {
    name: "close_trade",
    description:
      "Stage closing an OPEN trade (sets exit price/time). Does NOT save — itachi gets a Confirm/Discard button. Find the trade id via get_trades first.",
    schema: {
      type: "object" as const,
      properties: {
        trade_id: { type: "string" as const },
        exit_price: { type: "number" as const },
        exit_time: { type: "string" as const, description: "ISO-8601 UTC; default now" },
      },
      required: ["trade_id", "exit_price"],
    },
    run: async (input: { trade_id: string; exit_price: number; exit_time?: string }) => {
      const payload = {
        exit_price: input.exit_price,
        exit_time: input.exit_time ?? new Date().toISOString(),
      };
      pendingActions.set(chatId, {
        kind: "close",
        summary: `Close trade ${input.trade_id} @ ${input.exit_price}`,
        tradeId: input.trade_id,
        payload,
      });
      return "Close staged. Tell the user the exit details and that they must tap ✅ Save to apply.";
    },
  };

  return [searchStrategy, readArticle, getStats, getTrades, getCandles, proposeTrade, closeTrade];
}

/** Execute a confirmed pending action against the Nami API. */
export async function executePending(action: PendingAction): Promise<string> {
  const url = action.kind === "create" ? `${NAMI_API}/api/trades` : `${NAMI_API}/api/trades/${action.tradeId}`;
  const res = await fetch(url, {
    method: action.kind === "create" ? "POST" : "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(action.payload),
  });
  const json = (await res.json()) as { trade?: { id: string }; errors?: Record<string, string>; error?: string };
  if (!res.ok) {
    return `❌ Nami rejected it: ${JSON.stringify(json.errors ?? json.error ?? res.status)}`;
  }
  return action.kind === "create"
    ? `✅ Saved to the journal (id ${json.trade?.id}). Dashboard is updated.`
    : `✅ Trade closed. Dashboard is updated.`;
}
