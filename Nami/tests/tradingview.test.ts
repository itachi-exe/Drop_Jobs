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

  it("maps major indices to embed-safe OANDA CFD feeds", () => {
    expect(tvSymbol("NAS100")).toBe("OANDA:NAS100USD");
    expect(tvSymbol("SPX500")).toBe("OANDA:SPX500USD");
    expect(tvSymbol("US30")).toBe("OANDA:US30USD");
    // common aliases resolve to the same feeds
    expect(tvSymbol("IXIC")).toBe("OANDA:NAS100USD");
    expect(tvSymbol("SPX")).toBe("OANDA:SPX500USD");
    expect(tvSymbol("DJI")).toBe("OANDA:US30USD");
    // index mapping wins even if an asset class is supplied
    expect(tvSymbol("SPX", "stocks")).toBe("OANDA:SPX500USD");
  });

  it("normalizes case and whitespace", () => {
    expect(tvSymbol(" btcusdt ", "crypto")).toBe("BINANCE:BTCUSDT");
    expect(tvSymbol("eurusd")).toBe("OANDA:EURUSD");
  });
});

describe("candleSource mapping", () => {
  it("routes crypto to Binance, the rest to Yahoo", async () => {
    const { candleSource } = await import("@/lib/candles");
    expect(candleSource("BTCUSDT", "crypto")).toEqual({ provider: "binance", id: "BTCUSDT" });
    expect(candleSource("MNTUSDT")).toEqual({ provider: "binance", id: "MNTUSDT" });
    expect(candleSource("EURUSD", "forex")).toEqual({ provider: "yahoo", id: "EURUSD=X" });
    expect(candleSource("AAPL", "stocks")).toEqual({ provider: "yahoo", id: "AAPL" });
  });

  it("maps indices and metals to their Yahoo feeds", async () => {
    const { candleSource } = await import("@/lib/candles");
    expect(candleSource("NAS100")).toEqual({ provider: "yahoo", id: "^NDX" });
    expect(candleSource("SPX500")).toEqual({ provider: "yahoo", id: "^GSPC" });
    expect(candleSource("US30")).toEqual({ provider: "yahoo", id: "^DJI" });
    expect(candleSource("XAUUSD", "forex")).toEqual({ provider: "yahoo", id: "GC=F" });
  });

  it("normalizes interval keys", async () => {
    const { normalizeInterval } = await import("@/lib/candles");
    expect(normalizeInterval("15m")).toBe("15m");
    expect(normalizeInterval("1d")).toBe("1d");
    expect(normalizeInterval("bogus")).toBe("1h");
    expect(normalizeInterval(null)).toBe("1h");
  });
});
