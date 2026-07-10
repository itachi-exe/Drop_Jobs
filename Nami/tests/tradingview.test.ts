import { describe, expect, it } from "vitest";
import { tvSymbol } from "@/lib/tradingview";

describe("tvSymbol mapping", () => {
  it("uses the asset class when known", () => {
    expect(tvSymbol("BTCUSDT", "crypto")).toBe("BINANCE:BTCUSDT");
    expect(tvSymbol("EURUSD", "forex")).toBe("OANDA:EURUSD");
    expect(tvSymbol("XAUUSD", "forex")).toBe("OANDA:XAUUSD");
    expect(tvSymbol("ES1!", "futures")).toBe("ES1!");
    expect(tvSymbol("AAPL", "stocks")).toBe("AAPL");
  });

  it("falls back to shape heuristics without an asset class", () => {
    expect(tvSymbol("BTCUSDT")).toBe("BINANCE:BTCUSDT");
    expect(tvSymbol("MNTUSDT")).toBe("BINANCE:MNTUSDT");
    expect(tvSymbol("EURUSD")).toBe("OANDA:EURUSD");
    expect(tvSymbol("XAUUSD")).toBe("OANDA:XAUUSD");
    expect(tvSymbol("AAPL")).toBe("AAPL");
  });

  it("normalizes case and whitespace", () => {
    expect(tvSymbol(" btcusdt ", "crypto")).toBe("BINANCE:BTCUSDT");
    expect(tvSymbol("eurusd")).toBe("OANDA:EURUSD");
  });
});
