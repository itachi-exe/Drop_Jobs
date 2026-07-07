import { describe, expect, it } from "vitest";
import { generateDemoTrades } from "@/lib/seed";
import { computeStats, isClosed } from "@/lib/metrics";
import { validateTradeInput } from "@/lib/validate";

const ANCHOR = new Date("2026-07-01T00:00:00.000Z");

describe("demo seed", () => {
  it("is deterministic for the same anchor", () => {
    expect(generateDemoTrades(ANCHOR)).toEqual(generateDemoTrades(ANCHOR));
  });

  it("has ~60 closed trades over 90 days plus a few open positions", () => {
    const trades = generateDemoTrades(ANCHOR);
    const closed = trades.filter(isClosed);
    const open = trades.filter((t) => !isClosed(t));
    expect(closed.length).toBeGreaterThanOrEqual(50);
    expect(closed.length).toBeLessThanOrEqual(75);
    expect(open.length).toBeGreaterThanOrEqual(2);
    expect(open.length).toBeLessThanOrEqual(6);
    const min = new Date(ANCHOR.getTime() - 90 * 864e5).toISOString();
    for (const t of trades) {
      expect(t.entry_time >= min && t.entry_time <= ANCHOR.toISOString()).toBe(true);
    }
  });

  it("targets a realistic ~55% win rate", () => {
    const s = computeStats(generateDemoTrades(ANCHOR), 10000);
    expect(s.winRate).toBeGreaterThan(0.4);
    expect(s.winRate).toBeLessThan(0.7);
  });

  it("every generated trade passes validation and uses spec symbols/strategies", () => {
    const symbols = new Set(["BTCUSDT", "ETHUSDT", "SOLUSDT", "MNTUSDT", "EURUSD", "XAUUSD"]);
    const strategies = new Set(["Breakout", "Pullback", "S/R flip", "News fade"]);
    const trades = generateDemoTrades(ANCHOR);
    for (const t of trades) {
      expect(symbols.has(t.symbol)).toBe(true);
      expect(strategies.has(t.strategy ?? "")).toBe(true);
      const { id, created_at, updated_at, ...input } = t;
      expect(validateTradeInput(input).ok).toBe(true);
    }
  });
});
