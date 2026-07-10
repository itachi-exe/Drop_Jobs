import { describe, expect, it } from "vitest";
import {
  computeStats,
  durationMin,
  isClosed,
  outcome,
  pnl,
  rMultiple,
} from "@/lib/metrics";
import type { ClosedTrade } from "@/lib/types";
import { mkTrade } from "./helpers";

const closed = (o: Parameters<typeof mkTrade>[0] = {}) => mkTrade(o) as ClosedTrade;

describe("per-trade math", () => {
  it("long pnl = (exit - entry) * qty - fees", () => {
    const t = closed({ entry_price: 100, exit_price: 150, quantity: 10, fees: 10 });
    expect(pnl(t)).toBe(490);
  });

  it("short pnl = (entry - exit) * qty - fees", () => {
    const t = closed({
      direction: "short",
      entry_price: 150,
      exit_price: 100,
      quantity: 10,
      fees: 10,
    });
    expect(pnl(t)).toBe(490);
  });

  it("losing short: price went up", () => {
    const t = closed({
      direction: "short",
      entry_price: 100,
      exit_price: 120,
      quantity: 5,
      fees: 0,
    });
    expect(pnl(t)).toBe(-100);
  });

  it("fees can flip a gross win into a net loss", () => {
    const t = closed({ entry_price: 100, exit_price: 101, quantity: 1, fees: 5 });
    expect(pnl(t)).toBe(-4);
    expect(outcome(t)).toBe("loss");
  });

  it("outcome: win / loss / breakeven", () => {
    expect(outcome(closed({ entry_price: 100, exit_price: 110, quantity: 1, fees: 0 }))).toBe("win");
    expect(outcome(closed({ entry_price: 100, exit_price: 90, quantity: 1, fees: 0 }))).toBe("loss");
    expect(outcome(closed({ entry_price: 100, exit_price: 100, quantity: 1, fees: 0 }))).toBe("breakeven");
  });

  it("rMultiple = pnl / risk_amount, null without risk", () => {
    const t = closed({ entry_price: 100, exit_price: 150, quantity: 10, fees: 0, risk_amount: 250 });
    expect(rMultiple(t)).toBe(2);
    expect(rMultiple(closed({ risk_amount: null }))).toBeNull();
  });

  it("durationMin between entry and exit", () => {
    const t = closed({
      entry_time: "2026-06-01T10:00:00.000Z",
      exit_time: "2026-06-01T12:30:00.000Z",
    });
    expect(durationMin(t)).toBe(150);
  });

  it("isClosed requires both exit price and exit time", () => {
    expect(isClosed(mkTrade())).toBe(true);
    expect(isClosed(mkTrade({ exit_price: null, exit_time: null }))).toBe(false);
    expect(isClosed(mkTrade({ exit_price: null }))).toBe(false);
    expect(isClosed(mkTrade({ exit_time: null }))).toBe(false);
  });
});

describe("computeStats aggregates", () => {
  it("zero trades: safe zeros, empty curve, no crash", () => {
    const s = computeStats([], 10000);
    expect(s.closedCount).toBe(0);
    expect(s.openCount).toBe(0);
    expect(s.netPnl).toBe(0);
    expect(s.winRate).toBe(0);
    expect(s.profitFactor).toBe(0);
    expect(s.expectancy).toBe(0);
    expect(s.gainPct).toBe(0);
    expect(s.equityCurve).toEqual([]);
    expect(s.maxDrawdown).toEqual({ pct: 0, abs: 0 });
    expect(s.bestDay).toBeNull();
    expect(s.worstDay).toBeNull();
    expect(s.currentStreak).toEqual({ type: "none", count: 0 });
  });

  it("open trades are excluded from every aggregate but counted as open", () => {
    const open = mkTrade({ exit_price: null, exit_time: null });
    const win = closed({ entry_price: 100, exit_price: 200, quantity: 1, fees: 0 });
    const s = computeStats([open, win], 1000);
    expect(s.openCount).toBe(1);
    expect(s.closedCount).toBe(1);
    expect(s.netPnl).toBe(100);
    expect(s.equityCurve).toHaveLength(1);
    expect(Object.keys(s.byDay)).toHaveLength(1);
  });

  it("all-win: profitFactor Infinity, winRate 1", () => {
    const trades = [
      closed({ entry_price: 100, exit_price: 110, quantity: 1, fees: 0 }),
      closed({ entry_price: 100, exit_price: 120, quantity: 1, fees: 0 }),
    ];
    const s = computeStats(trades, 1000);
    expect(s.winRate).toBe(1);
    expect(s.profitFactor).toBe(Infinity);
    expect(s.grossLoss).toBe(0);
    expect(s.avgLoss).toBe(0);
  });

  it("all-loss: winRate 0, profitFactor 0", () => {
    const trades = [
      closed({ entry_price: 100, exit_price: 90, quantity: 1, fees: 0 }),
      closed({ entry_price: 100, exit_price: 80, quantity: 1, fees: 0 }),
    ];
    const s = computeStats(trades, 1000);
    expect(s.winRate).toBe(0);
    expect(s.profitFactor).toBe(0);
    expect(s.grossProfit).toBe(0);
    expect(s.netPnl).toBe(-30);
  });

  it("mixed: netPnl, winRate, profitFactor, avgWin/avgLoss, expectancy", () => {
    const trades = [
      closed({ entry_price: 100, exit_price: 130, quantity: 1, fees: 0 }), // +30
      closed({ entry_price: 100, exit_price: 110, quantity: 1, fees: 0 }), // +10
      closed({ entry_price: 100, exit_price: 90, quantity: 1, fees: 0 }), // -10
      closed({ entry_price: 100, exit_price: 100, quantity: 1, fees: 0 }), // 0 breakeven
    ];
    const s = computeStats(trades, 1000);
    expect(s.netPnl).toBe(30);
    expect(s.grossProfit).toBe(40);
    expect(s.grossLoss).toBe(10);
    expect(s.winRate).toBe(0.5); // 2 wins of 4 closed
    expect(s.profitFactor).toBe(4);
    expect(s.avgWin).toBe(20);
    expect(s.avgLoss).toBe(10);
    // expectancy = winRate*avgWin - (1-winRate)*avgLoss = 0.5*20 - 0.5*10
    expect(s.expectancy).toBe(5);
    expect(s.gainPct).toBeCloseTo(0.03);
  });

  it("equity curve is ordered by exit_time even when input is unsorted", () => {
    const later = closed({
      entry_price: 100, exit_price: 110, quantity: 1, fees: 0,
      exit_time: "2026-06-02T10:00:00.000Z",
    }); // +10
    const earlier = closed({
      entry_price: 100, exit_price: 90, quantity: 1, fees: 0,
      exit_time: "2026-06-01T10:00:00.000Z",
    }); // -10
    const s = computeStats([later, earlier], 1000);
    expect(s.equityCurve.map((p) => p.equity)).toEqual([990, 1000]);
    expect(s.equityCurve[0].t < s.equityCurve[1].t).toBe(true);
  });

  it("maxDrawdown: peak-to-trough in $ and % of peak", () => {
    // start 1000 → 1200 (peak) → 900 (trough) → 1100
    const seq = [
      { exit: "2026-06-01T00:00:00.000Z", p: 200 },
      { exit: "2026-06-02T00:00:00.000Z", p: -300 },
      { exit: "2026-06-03T00:00:00.000Z", p: 200 },
    ].map(({ exit, p }) =>
      closed({
        entry_price: 100,
        exit_price: 100 + p,
        quantity: 1,
        fees: 0,
        exit_time: exit,
      }),
    );
    const s = computeStats(seq, 1000);
    expect(s.maxDrawdown.abs).toBe(300);
    expect(s.maxDrawdown.pct).toBeCloseTo(300 / 1200);
  });

  it("streaks: best win streak, worst loss streak, current streak", () => {
    // W W L L L W  (by exit_time order)
    const outcomes = [10, 10, -10, -10, -10, 10];
    const trades = outcomes.map((p, i) =>
      closed({
        entry_price: 100,
        exit_price: 100 + p,
        quantity: 1,
        fees: 0,
        exit_time: `2026-06-0${i + 1}T10:00:00.000Z`,
      }),
    );
    const s = computeStats(trades, 1000);
    expect(s.bestWinStreak).toBe(2);
    expect(s.worstLossStreak).toBe(3);
    expect(s.currentStreak).toEqual({ type: "win", count: 1 });
  });

  it("byDay groups by UTC exit date; bestDay/worstDay", () => {
    const trades = [
      closed({ entry_price: 100, exit_price: 150, quantity: 1, fees: 0, exit_time: "2026-06-01T09:00:00.000Z" }),
      closed({ entry_price: 100, exit_price: 130, quantity: 1, fees: 0, exit_time: "2026-06-01T15:00:00.000Z" }),
      closed({ entry_price: 100, exit_price: 60, quantity: 1, fees: 0, exit_time: "2026-06-02T09:00:00.000Z" }),
    ];
    const s = computeStats(trades, 1000);
    expect(s.byDay["2026-06-01"]).toEqual({ pnl: 80, trades: 2, wins: 2 });
    expect(s.byDay["2026-06-02"]).toEqual({ pnl: -40, trades: 1, wins: 0 });
    expect(s.bestDay).toEqual({ date: "2026-06-01", pnl: 80 });
    expect(s.worstDay).toEqual({ date: "2026-06-02", pnl: -40 });
  });

  it("bySymbol / byStrategy carry pnl, count and winRate", () => {
    const trades = [
      closed({ symbol: "BTCUSDT", strategy: "Breakout", entry_price: 100, exit_price: 120, quantity: 1, fees: 0 }),
      closed({ symbol: "BTCUSDT", strategy: "Pullback", entry_price: 100, exit_price: 90, quantity: 1, fees: 0 }),
      closed({ symbol: "EURUSD", strategy: "Breakout", entry_price: 1, exit_price: 1.1, quantity: 100, fees: 0 }),
    ];
    const s = computeStats(trades, 1000);
    const btc = s.bySymbol.find((g) => g.key === "BTCUSDT")!;
    expect(btc.trades).toBe(2);
    expect(btc.pnl).toBe(10);
    expect(btc.winRate).toBe(0.5);
    const breakout = s.byStrategy.find((g) => g.key === "Breakout")!;
    expect(breakout.trades).toBe(2);
    expect(breakout.winRate).toBe(1);
  });

  it("byWeekday uses UTC exit day, byHour uses UTC entry hour", () => {
    const t = closed({
      entry_time: "2026-06-03T14:00:00.000Z", // Wednesday 14h
      exit_time: "2026-06-04T02:00:00.000Z", // Thursday
      entry_price: 100, exit_price: 110, quantity: 1, fees: 0,
    });
    const s = computeStats([t], 1000);
    expect(s.byWeekday.find((g) => g.key === "Thu")!.trades).toBe(1);
    expect(s.byHour.find((g) => g.key === "14")!.trades).toBe(1);
  });

  it("long/short split", () => {
    const trades = [
      closed({ direction: "long", entry_price: 100, exit_price: 110, quantity: 1, fees: 0 }),
      closed({ direction: "short", entry_price: 100, exit_price: 110, quantity: 1, fees: 0 }), // loss
      closed({ direction: "short", entry_price: 100, exit_price: 80, quantity: 1, fees: 0 }), // win
    ];
    const s = computeStats(trades, 1000);
    expect(s.longStats).toEqual({ count: 1, winRate: 1, netPnl: 10 });
    expect(s.shortStats.count).toBe(2);
    expect(s.shortStats.winRate).toBe(0.5);
    expect(s.shortStats.netPnl).toBe(10);
  });

  it("rHistogram buckets only trades with risk_amount", () => {
    const trades = [
      closed({ entry_price: 100, exit_price: 130, quantity: 1, fees: 0, risk_amount: 10 }), // +3R
      closed({ entry_price: 100, exit_price: 115, quantity: 1, fees: 0, risk_amount: 10 }), // +1.5R
      closed({ entry_price: 100, exit_price: 95, quantity: 1, fees: 0, risk_amount: 10 }), // -0.5R
      closed({ entry_price: 100, exit_price: 70, quantity: 1, fees: 0, risk_amount: 10 }), // -3R
      closed({ entry_price: 100, exit_price: 110, quantity: 1, fees: 0, risk_amount: null }), // ignored
    ];
    const s = computeStats(trades, 1000);
    const get = (b: string) => s.rHistogram.find((x) => x.bucket === b)!.count;
    expect(get("≥2R")).toBe(1);
    expect(get("1..2R")).toBe(1);
    expect(get("-1..0R")).toBe(1);
    expect(get("≤-2R")).toBe(1);
    expect(s.rHistogram.reduce((a, b) => a + b.count, 0)).toBe(4);
  });

  it("durationScatter and avgDurationMin", () => {
    const trades = [
      closed({ entry_time: "2026-06-01T10:00:00.000Z", exit_time: "2026-06-01T11:00:00.000Z", entry_price: 100, exit_price: 110, quantity: 1, fees: 0 }),
      closed({ entry_time: "2026-06-02T10:00:00.000Z", exit_time: "2026-06-02T13:00:00.000Z", entry_price: 100, exit_price: 90, quantity: 1, fees: 0 }),
    ];
    const s = computeStats(trades, 1000);
    expect(s.avgDurationMin).toBe(120);
    expect(s.durationScatter).toHaveLength(2);
    expect(s.durationScatter[0]).toMatchObject({ minutes: 60, pnl: 10 });
  });
});

describe("TraderWaves dashboard metrics", () => {
  const onDay = (day: string, p: number) =>
    closed({
      entry_price: 100,
      exit_price: 100 + p,
      quantity: 1,
      fees: 0,
      entry_time: `${day}T09:00:00.000Z`,
      exit_time: `${day}T10:00:00.000Z`,
    });

  it("dayStreaks count trading days, not trades; flat day resets", () => {
    // day1: +10+10 win · day2: -30 loss · day3: -5 loss · day4: net 0 flat · day5: +5 win
    const trades = [
      onDay("2026-06-01", 10),
      onDay("2026-06-01", 10),
      onDay("2026-06-02", -30),
      onDay("2026-06-03", -5),
      onDay("2026-06-04", 20),
      onDay("2026-06-04", -20),
      onDay("2026-06-05", 5),
    ];
    const s = computeStats(trades, 1000);
    expect(s.dayStreaks.best).toBe(1);
    expect(s.dayStreaks.worst).toBe(2);
    expect(s.dayStreaks.current).toEqual({ type: "win", count: 1 });
  });

  it("activeDays / spanDays and inclusive span", () => {
    const trades = [onDay("2026-06-01", 10), onDay("2026-06-10", 10)];
    const s = computeStats(trades, 1000);
    expect(s.activeDays).toBe(2);
    expect(s.spanDays).toBe(10);
  });

  it("periodReturns spread net return linearly over the span", () => {
    // +100 on 1000 over 10 days ⇒ 1%/day
    const trades = [onDay("2026-06-01", 50), onDay("2026-06-10", 50)];
    const s = computeStats(trades, 1000);
    expect(s.periodReturns.dailyPct).toBeCloseTo(0.01);
    expect(s.periodReturns.weeklyPct).toBeCloseTo(0.07);
    expect(s.periodReturns.monthlyPct).toBeCloseTo(0.3044);
    expect(s.periodReturns.annualizedPct).toBeCloseTo(3.65);
  });

  it("periodReturns are zero with no trades or zero balance", () => {
    expect(computeStats([], 1000).periodReturns.dailyPct).toBe(0);
    expect(computeStats([onDay("2026-06-01", 10)], 0).periodReturns.dailyPct).toBe(0);
  });

  it("balances and totalFees", () => {
    const trades = [
      onDay("2026-06-01", 200), // 1200 peak
      onDay("2026-06-02", -300), // 900
      closed({
        entry_price: 100, exit_price: 150, quantity: 1, fees: 25,
        entry_time: "2026-06-03T09:00:00.000Z", exit_time: "2026-06-03T10:00:00.000Z",
      }), // +25 net, fees 25
    ];
    const s = computeStats(trades, 1000);
    expect(s.currentBalance).toBe(925);
    expect(s.highestBalance).toBe(1200);
    expect(s.totalFees).toBe(25);
  });

  it("waveScore: zeroed when empty, sub-scores from the trade set", () => {
    expect(computeStats([], 1000).waveScore.overall).toBe(0);

    // 1 win +30 / 1 loss -10 on consecutive days, both risk-tagged, tiny drawdown
    const trades = [
      closed({
        entry_price: 100, exit_price: 130, quantity: 1, fees: 0, risk_amount: 10,
        entry_time: "2026-06-01T09:00:00.000Z", exit_time: "2026-06-01T10:00:00.000Z",
      }),
      closed({
        entry_price: 100, exit_price: 90, quantity: 1, fees: 0, risk_amount: 10,
        entry_time: "2026-06-02T09:00:00.000Z", exit_time: "2026-06-02T10:00:00.000Z",
      }),
    ];
    const s = computeStats(trades, 1000);
    expect(s.waveScore.entry).toBe(50); // 50% win rate
    expect(s.waveScore.exit).toBe(75); // 30 / (30 + 10)
    expect(s.waveScore.risk).toBe(100); // all trades risk-tagged
    // dd = 10 of peak 1030 ⇒ stability = 100 * (1 - 5 * 10/1030) ≈ 95
    expect(s.waveScore.stability).toBe(95);
    expect(s.waveScore.tempo).toBe(100); // traded every day of the span
    expect(s.waveScore.overall).toBe(84); // round(420 / 5)
  });
});

describe("group extensions for leaderboard/markets", () => {
  it("groups carry grossProfit/grossLoss and long counts; byAssetClass groups", () => {
    const trades = [
      mkTrade({ asset_class: "crypto", direction: "long", entry_price: 100, exit_price: 130, quantity: 1, fees: 0 }) as ClosedTrade,
      mkTrade({ asset_class: "crypto", direction: "short", entry_price: 100, exit_price: 110, quantity: 1, fees: 0 }) as ClosedTrade, // -10
      mkTrade({ symbol: "EURUSD", asset_class: "forex", direction: "long", entry_price: 1, exit_price: 1.5, quantity: 100, fees: 0 }) as ClosedTrade, // +50
    ];
    const s = computeStats(trades, 1000);
    const crypto = s.byAssetClass.find((g) => g.key === "crypto")!;
    expect(crypto.trades).toBe(2);
    expect(crypto.grossProfit).toBe(30);
    expect(crypto.grossLoss).toBe(10);
    expect(crypto.longs).toBe(1);
    const forex = s.byAssetClass.find((g) => g.key === "forex")!;
    expect(forex.pnl).toBe(50);
    expect(forex.longs).toBe(1);
    const sym = s.bySymbol.find((g) => g.key === "BTCUSDT")!;
    expect(sym.grossProfit).toBe(30);
    expect(sym.grossLoss).toBe(10);
  });
});
