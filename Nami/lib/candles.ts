import type { AssetClass } from "./types";
import { isForexPair, looksCrypto } from "./tradingview";

/**
 * Where /api/candles sources OHLC data for a symbol:
 * crypto → Binance public API (no key), everything else → Yahoo Finance chart API.
 */
export type Provider = "binance" | "yahoo";

export interface CandleSource {
  provider: Provider;
  id: string;
}

const INDEX_YAHOO: Record<string, string> = {
  NAS100: "^NDX",
  SPX500: "^GSPC",
  US30: "^DJI",
  IXIC: "^IXIC",
  NDX: "^NDX",
  SPX: "^GSPC",
  DJI: "^DJI",
};

// Spot metals have no keyless feed; front-month futures track them closely.
const METALS_YAHOO: Record<string, string> = {
  XAUUSD: "GC=F",
  XAGUSD: "SI=F",
};

export function candleSource(symbol: string, assetClass?: AssetClass): CandleSource {
  const s = symbol.toUpperCase().trim();
  if (INDEX_YAHOO[s]) return { provider: "yahoo", id: INDEX_YAHOO[s] };
  if (METALS_YAHOO[s]) return { provider: "yahoo", id: METALS_YAHOO[s] };
  if (assetClass === "crypto" || (assetClass === undefined && looksCrypto(s))) {
    return { provider: "binance", id: s };
  }
  if (assetClass === "forex" || (assetClass === undefined && isForexPair(s))) {
    return { provider: "yahoo", id: `${s}=X` };
  }
  return { provider: "yahoo", id: s }; // stocks/futures tickers pass through
}

export const INTERVALS = {
  "15m": { binance: "15m", yahoo: "15m", yahooRange: "30d" },
  "1h": { binance: "1h", yahoo: "60m", yahooRange: "180d" },
  "1d": { binance: "1d", yahoo: "1d", yahooRange: "3y" },
} as const;

export type IntervalKey = keyof typeof INTERVALS;

export function normalizeInterval(value: string | null): IntervalKey {
  return value && value in INTERVALS ? (value as IntervalKey) : "1h";
}

export interface Candle {
  time: number; // unix seconds (UTC)
  open: number;
  high: number;
  low: number;
  close: number;
}
