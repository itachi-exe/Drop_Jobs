import type {
  ClosedTrade,
  GroupStat,
  Outcome,
  SideStat,
  Stats,
  Trade,
} from "./types";
import { R_BUCKETS } from "./types";

export function isClosed(trade: Trade): trade is ClosedTrade {
  return trade.exit_price !== null && trade.exit_time !== null;
}

export function pnl(trade: ClosedTrade): number {
  const gross =
    trade.direction === "long"
      ? (trade.exit_price - trade.entry_price) * trade.quantity
      : (trade.entry_price - trade.exit_price) * trade.quantity;
  return gross - trade.fees;
}

export function rMultiple(trade: ClosedTrade): number | null {
  if (trade.risk_amount === null || trade.risk_amount <= 0) return null;
  return pnl(trade) / trade.risk_amount;
}

export function durationMin(trade: ClosedTrade): number {
  return (new Date(trade.exit_time).getTime() - new Date(trade.entry_time).getTime()) / 60000;
}

export function outcome(trade: ClosedTrade): Outcome {
  const p = pnl(trade);
  if (p > 0) return "win";
  if (p < 0) return "loss";
  return "breakeven";
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WEEKDAY_ORDER = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

interface GroupAcc {
  pnl: number;
  trades: number;
  wins: number;
}

function groupToStats(map: Map<string, GroupAcc>): GroupStat[] {
  return [...map.entries()].map(([key, g]) => ({
    key,
    pnl: g.pnl,
    trades: g.trades,
    winRate: g.trades === 0 ? 0 : g.wins / g.trades,
  }));
}

function accumulate(map: Map<string, GroupAcc>, key: string, p: number): void {
  const g = map.get(key) ?? { pnl: 0, trades: 0, wins: 0 };
  g.pnl += p;
  g.trades += 1;
  if (p > 0) g.wins += 1;
  map.set(key, g);
}

function rBucket(r: number): (typeof R_BUCKETS)[number] {
  if (r <= -2) return "≤-2R";
  if (r <= -1) return "-2..-1R";
  if (r < 0) return "-1..0R";
  if (r < 1) return "0..1R";
  if (r < 2) return "1..2R";
  return "≥2R";
}

export function computeStats(trades: Trade[], startingBalance: number): Stats {
  const closed = trades
    .filter(isClosed)
    .sort((a, b) => a.exit_time.localeCompare(b.exit_time));
  const openCount = trades.length - closed.length;

  let netPnl = 0;
  let grossProfit = 0;
  let grossLoss = 0;
  let wins = 0;
  let losses = 0;
  let totalDuration = 0;

  const equityCurve: Stats["equityCurve"] = [];
  const byDay: Stats["byDay"] = {};
  const bySymbol = new Map<string, GroupAcc>();
  const byStrategy = new Map<string, GroupAcc>();
  const byWeekday = new Map<string, GroupAcc>();
  const byHour = new Map<string, GroupAcc>();
  const rHistogram = R_BUCKETS.map((bucket) => ({ bucket: bucket as string, count: 0 }));
  const durationScatter: Stats["durationScatter"] = [];

  const long: GroupAcc = { pnl: 0, trades: 0, wins: 0 };
  const short: GroupAcc = { pnl: 0, trades: 0, wins: 0 };

  let equity = startingBalance;
  let peak = startingBalance;
  let ddAbs = 0;
  let ddPct = 0;

  let bestWinStreak = 0;
  let worstLossStreak = 0;
  let runType: "win" | "loss" | "none" = "none";
  let runCount = 0;

  for (const t of closed) {
    const p = pnl(t);
    netPnl += p;
    if (p > 0) {
      grossProfit += p;
      wins += 1;
    } else if (p < 0) {
      grossLoss += -p;
      losses += 1;
    }

    equity += p;
    equityCurve.push({ t: t.exit_time, equity });
    if (equity > peak) peak = equity;
    const dd = peak - equity;
    if (dd > ddAbs) {
      ddAbs = dd;
      ddPct = peak > 0 ? dd / peak : 0;
    }

    const day = t.exit_time.slice(0, 10);
    const d = byDay[day] ?? { pnl: 0, trades: 0 };
    d.pnl += p;
    d.trades += 1;
    byDay[day] = d;

    accumulate(bySymbol, t.symbol, p);
    accumulate(byStrategy, t.strategy?.trim() || "Untagged", p);
    accumulate(byWeekday, WEEKDAYS[new Date(t.exit_time).getUTCDay()], p);
    accumulate(byHour, String(new Date(t.entry_time).getUTCHours()), p);

    const side = t.direction === "long" ? long : short;
    side.pnl += p;
    side.trades += 1;
    if (p > 0) side.wins += 1;

    const r = rMultiple(t);
    if (r !== null) {
      rHistogram.find((b) => b.bucket === rBucket(r))!.count += 1;
    }

    const mins = durationMin(t);
    totalDuration += mins;
    durationScatter.push({ minutes: mins, pnl: p, symbol: t.symbol });

    // streaks: breakeven resets both
    const o = outcome(t);
    if (o === "breakeven") {
      runType = "none";
      runCount = 0;
    } else if (o === runType) {
      runCount += 1;
    } else {
      runType = o;
      runCount = 1;
    }
    if (runType === "win" && runCount > bestWinStreak) bestWinStreak = runCount;
    if (runType === "loss" && runCount > worstLossStreak) worstLossStreak = runCount;
  }

  const closedCount = closed.length;
  const winRate = closedCount === 0 ? 0 : wins / closedCount;
  const avgWin = wins === 0 ? 0 : grossProfit / wins;
  const avgLoss = losses === 0 ? 0 : grossLoss / losses;
  const profitFactor =
    grossLoss === 0 ? (grossProfit > 0 ? Infinity : 0) : grossProfit / grossLoss;
  const expectancy = closedCount === 0 ? 0 : winRate * avgWin - (1 - winRate) * avgLoss;

  let bestDay: Stats["bestDay"] = null;
  let worstDay: Stats["worstDay"] = null;
  for (const [date, stat] of Object.entries(byDay)) {
    if (!bestDay || stat.pnl > bestDay.pnl) bestDay = { date, pnl: stat.pnl };
    if (!worstDay || stat.pnl < worstDay.pnl) worstDay = { date, pnl: stat.pnl };
  }

  const toSide = (g: GroupAcc): SideStat => ({
    count: g.trades,
    winRate: g.trades === 0 ? 0 : g.wins / g.trades,
    netPnl: g.pnl,
  });

  return {
    closedCount,
    openCount,
    netPnl,
    grossProfit,
    grossLoss,
    winRate,
    profitFactor,
    avgWin,
    avgLoss,
    expectancy,
    gainPct: startingBalance > 0 ? netPnl / startingBalance : 0,
    equityCurve,
    maxDrawdown: { pct: ddPct, abs: ddAbs },
    currentStreak: { type: runType, count: runCount },
    bestWinStreak,
    worstLossStreak,
    byDay,
    bySymbol: groupToStats(bySymbol),
    byStrategy: groupToStats(byStrategy),
    byWeekday: WEEKDAY_ORDER.filter((d) => byWeekday.has(d)).map((d) => {
      const g = byWeekday.get(d)!;
      return { key: d, pnl: g.pnl, trades: g.trades, winRate: g.trades ? g.wins / g.trades : 0 };
    }),
    byHour: groupToStats(byHour).sort((a, b) => Number(a.key) - Number(b.key)),
    bestDay,
    worstDay,
    avgDurationMin: closedCount === 0 ? 0 : totalDuration / closedCount,
    longStats: toSide(long),
    shortStats: toSide(short),
    rHistogram,
    durationScatter,
  };
}
