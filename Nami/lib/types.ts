export type Direction = "long" | "short";
export type AssetClass = "crypto" | "forex" | "futures" | "stocks";
export type Outcome = "win" | "loss" | "breakeven";

export interface Trade {
  id: string;
  symbol: string;
  asset_class: AssetClass;
  direction: Direction;
  entry_price: number;
  exit_price: number | null;
  quantity: number;
  fees: number;
  risk_amount: number | null;
  entry_time: string; // ISO-8601 UTC
  exit_time: string | null; // null ⇒ open trade
  strategy: string | null;
  setup: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export type ClosedTrade = Trade & { exit_price: number; exit_time: string };

export interface TradeInput {
  symbol: string;
  asset_class: AssetClass;
  direction: Direction;
  entry_price: number;
  exit_price: number | null;
  quantity: number;
  fees: number;
  risk_amount: number | null;
  entry_time: string;
  exit_time: string | null;
  strategy: string | null;
  setup: string | null;
  notes: string | null;
}

export interface EquityPoint {
  t: string;
  equity: number;
}

export interface DayStat {
  pnl: number;
  trades: number;
  wins: number;
}

export interface GroupStat {
  key: string;
  pnl: number;
  trades: number;
  winRate: number;
  grossProfit: number;
  grossLoss: number; // absolute value
  longs: number; // count of long trades in the group
}

export interface SideStat {
  count: number;
  winRate: number;
  netPnl: number;
}

export interface Streaks {
  current: { type: "win" | "loss" | "none"; count: number };
  best: number;
  worst: number;
}

/** Linear extrapolation of total return over the traded calendar span. */
export interface PeriodReturns {
  dailyPct: number;
  weeklyPct: number;
  monthlyPct: number;
  annualizedPct: number;
}

/** 0–100 sub-scores derived purely from the closed-trade set (see waveScore()). */
export interface WaveScore {
  entry: number;
  exit: number;
  risk: number;
  stability: number;
  tempo: number;
  overall: number;
}

export interface Stats {
  closedCount: number;
  openCount: number;
  netPnl: number;
  grossProfit: number;
  grossLoss: number; // absolute value
  winRate: number; // 0..1
  profitFactor: number; // may be Infinity (serialized as "inf" over JSON)
  avgWin: number;
  avgLoss: number; // absolute value
  expectancy: number;
  gainPct: number; // netPnl / startingBalance
  equityCurve: EquityPoint[];
  maxDrawdown: { pct: number; abs: number };
  currentStreak: { type: "win" | "loss" | "none"; count: number };
  bestWinStreak: number;
  worstLossStreak: number;
  dayStreaks: Streaks; // streaks counted in trading days (day pnl sign)
  totalFees: number;
  currentBalance: number; // startingBalance + netPnl
  highestBalance: number; // running equity peak (≥ startingBalance)
  activeDays: number; // distinct UTC days with ≥1 closed trade
  spanDays: number; // calendar days from first to last exit, inclusive
  periodReturns: PeriodReturns;
  waveScore: WaveScore;
  byDay: Record<string, DayStat>; // key YYYY-MM-DD (UTC, by exit_time)
  bySymbol: GroupStat[];
  byStrategy: GroupStat[];
  byAssetClass: GroupStat[];
  byWeekday: GroupStat[]; // Mon..Sun, by exit_time (UTC)
  byHour: GroupStat[]; // 0..23, by entry_time (UTC)
  bestDay: { date: string; pnl: number } | null;
  worstDay: { date: string; pnl: number } | null;
  avgDurationMin: number;
  longStats: SideStat;
  shortStats: SideStat;
  rHistogram: { bucket: string; count: number }[];
  durationScatter: { minutes: number; pnl: number; symbol: string }[];
}

export interface AppSettings {
  account_name: string;
  starting_balance: number;
  base_currency: string;
}

export const ASSET_CLASSES: AssetClass[] = ["crypto", "forex", "futures", "stocks"];
export const DIRECTIONS: Direction[] = ["long", "short"];
export const R_BUCKETS = ["≤-2R", "-2..-1R", "-1..0R", "0..1R", "1..2R", "≥2R"] as const;
