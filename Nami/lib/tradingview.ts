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

function isForexPair(symbol: string): boolean {
  return (
    symbol.length === 6 &&
    FOREX_CODES.has(symbol.slice(0, 3)) &&
    FOREX_CODES.has(symbol.slice(3))
  );
}

function looksCrypto(symbol: string): boolean {
  return /(USDT|USDC|BUSD)$/.test(symbol) || /^(BTC|ETH|SOL|MNT)/.test(symbol);
}

export function tvSymbol(symbol: string, assetClass?: AssetClass): string {
  const s = symbol.toUpperCase().trim();
  if (assetClass === "crypto") return `BINANCE:${s}`;
  if (assetClass === "forex") return `OANDA:${s}`;
  if (assetClass === "futures" || assetClass === "stocks") return s;
  if (isForexPair(s)) return `OANDA:${s}`;
  if (looksCrypto(s)) return `BINANCE:${s}`;
  return s;
}
