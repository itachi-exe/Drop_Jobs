import type { AssetClass, Direction, Trade } from "./types";

/** mulberry32 PRNG — tiny, deterministic, good enough for demo data. */
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SYMBOLS: { symbol: string; asset_class: AssetClass; price: number; qtyDecimals: number }[] = [
  { symbol: "BTCUSDT", asset_class: "crypto", price: 65000, qtyDecimals: 4 },
  { symbol: "ETHUSDT", asset_class: "crypto", price: 3500, qtyDecimals: 3 },
  { symbol: "SOLUSDT", asset_class: "crypto", price: 150, qtyDecimals: 2 },
  { symbol: "MNTUSDT", asset_class: "crypto", price: 1.2, qtyDecimals: 0 },
  { symbol: "EURUSD", asset_class: "forex", price: 1.085, qtyDecimals: 0 },
  { symbol: "XAUUSD", asset_class: "forex", price: 2400, qtyDecimals: 2 },
];

const STRATEGIES = ["Breakout", "Pullback", "S/R flip", "News fade"];

const NOTES = [
  "Clean setup, followed the plan.",
  "Entered late, chased a bit. Review entries.",
  "Perfect confluence with higher-timeframe level.",
  "Cut early on news volatility.",
  "Overleveraged relative to plan. Size down.",
  "Textbook retest entry, patient exit.",
];

const round = (n: number, dp: number) => {
  const f = 10 ** dp;
  return Math.round(n * f) / f;
};

const CLOSED_COUNT = 60;
const OPEN_COUNT = 4;

/**
 * Deterministic demo dataset: 60 closed trades spread over the 90 days before
 * `anchor` plus 4 open positions. Same anchor ⇒ identical output.
 */
export function generateDemoTrades(anchor: Date = new Date()): Trade[] {
  const rng = mulberry32(1337);
  const anchorMs = anchor.getTime();
  const DAY = 864e5;
  const trades: Trade[] = [];

  for (let i = 0; i < CLOSED_COUNT; i += 1) {
    const sym = SYMBOLS[Math.floor(rng() * SYMBOLS.length)];
    const direction: Direction = rng() < 0.5 ? "long" : "short";
    const strategy = STRATEGIES[Math.floor(rng() * STRATEGIES.length)];
    const isWin = rng() < 0.55;

    // spread entries oldest → newest across ~88 days, with jitter
    const offsetDays = 88 - (i * 86) / (CLOSED_COUNT - 1);
    const jitterMin = Math.floor(rng() * 600); // up to 10h
    const entryMs = anchorMs - offsetDays * DAY + jitterMin * 60000;
    const durationMin = 15 + Math.floor(rng() * 1800); // 15m .. 30h
    const exitMs = Math.min(entryMs + durationMin * 60000, anchorMs - 3600e3);

    const entryPrice = round(sym.price * (0.92 + rng() * 0.16), 5);
    const movePct = 0.006 + rng() * 0.03;
    const signed = isWin ? movePct : -movePct;
    const dirMul = direction === "long" ? 1 : -1;
    const exitPrice = round(entryPrice * (1 + signed * dirMul), 5);

    const notional = 500 + rng() * 4500;
    const quantity = Math.max(round(notional / entryPrice, sym.qtyDecimals), 1 / 10 ** sym.qtyDecimals);
    const fees = round(entryPrice * quantity * 0.0004, 2);
    const useRisk = rng() < 0.7;
    const risk = useRisk ? round(entryPrice * quantity * 0.01, 2) : null;

    const entry_time = new Date(entryMs).toISOString();
    const exit_time = new Date(Math.max(exitMs, entryMs + 60000)).toISOString();

    trades.push({
      id: `demo-${String(i + 1).padStart(3, "0")}`,
      symbol: sym.symbol,
      asset_class: sym.asset_class,
      direction,
      entry_price: entryPrice,
      exit_price: exitPrice,
      quantity,
      fees,
      risk_amount: risk,
      entry_time,
      exit_time,
      strategy,
      setup: rng() < 0.4 ? "A+ setup" : null,
      notes: rng() < 0.5 ? NOTES[Math.floor(rng() * NOTES.length)] : null,
      created_at: exit_time,
      updated_at: exit_time,
    });
  }

  for (let i = 0; i < OPEN_COUNT; i += 1) {
    const sym = SYMBOLS[Math.floor(rng() * SYMBOLS.length)];
    const direction: Direction = rng() < 0.5 ? "long" : "short";
    const entryMs = anchorMs - (0.5 + rng() * 4) * DAY;
    const entryPrice = round(sym.price * (0.95 + rng() * 0.1), 5);
    const notional = 500 + rng() * 3000;
    const quantity = Math.max(round(notional / entryPrice, sym.qtyDecimals), 1 / 10 ** sym.qtyDecimals);
    const entry_time = new Date(entryMs).toISOString();

    trades.push({
      id: `demo-open-${i + 1}`,
      symbol: sym.symbol,
      asset_class: sym.asset_class,
      direction,
      entry_price: entryPrice,
      exit_price: null,
      quantity,
      fees: 0,
      risk_amount: round(entryPrice * quantity * 0.01, 2),
      entry_time,
      exit_time: null,
      strategy: STRATEGIES[Math.floor(rng() * STRATEGIES.length)],
      setup: null,
      notes: null,
      created_at: entry_time,
      updated_at: entry_time,
    });
  }

  return trades;
}
