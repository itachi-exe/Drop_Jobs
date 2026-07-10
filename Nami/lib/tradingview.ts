import type { AssetClass } from "./types";

/**
 * Map a Nami symbol to a TradingView ticker.
 * With a known asset class: crypto → BINANCE, forex/metals → OANDA.
 * Without one, fall back to shape heuristics; unknown shapes pass through
 * unprefixed and TradingView resolves them to its default listing.
 */
const FOREX_CODES = new Set([
  "EUR", "USD", "GBP", "JPY", "CHF", "AUD", "NZD", "CAD", "NGN",
  "XAU", "XAG",
]);

export function isForexPair(symbol: string): boolean {
  return (
    symbol.length === 6 &&
    FOREX_CODES.has(symbol.slice(0, 3)) &&
    FOREX_CODES.has(symbol.slice(3))
  );
}

export function looksCrypto(symbol: string): boolean {
  return /(USDT|USDC|BUSD)$/.test(symbol) || /^(BTC|ETH|SOL|MNT)/.test(symbol);
}

/** Major indices always offered on /charts regardless of trade history. */
export const DEFAULT_INDICES = [
  { label: "NASDAQ", symbol: "NAS100" },
  { label: "S&P 500", symbol: "SPX500" },
  { label: "DOW", symbol: "US30" },
] as const;

// OANDA CFD mirrors — the native index feeds (SP:SPX, DJ:DJI, NASDAQ:IXIC)
// are restricted to tradingview.com and refuse to load in the free embed.
const INDEX_TICKERS: Record<string, string> = {
  NAS100: "OANDA:NAS100USD",
  SPX500: "OANDA:SPX500USD",
  US30: "OANDA:US30USD",
  IXIC: "OANDA:NAS100USD",
  NDX: "OANDA:NAS100USD",
  SPX: "OANDA:SPX500USD",
  DJI: "OANDA:US30USD",
};

export function tvSymbol(symbol: string, assetClass?: AssetClass): string {
  const s = symbol.toUpperCase().trim();
  if (INDEX_TICKERS[s]) return INDEX_TICKERS[s];
  if (assetClass === "crypto") return `BINANCE:${s}`;
  if (assetClass === "forex") return `OANDA:${s}`;
  if (assetClass === "futures" || assetClass === "stocks") return s;
  if (isForexPair(s)) return `OANDA:${s}`;
  if (looksCrypto(s)) return `BINANCE:${s}`;
  return s;
}
