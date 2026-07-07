import { describe, expect, it } from "vitest";
import { CSV_COLUMNS, parseCsv, serializeCsv } from "@/lib/csv";
import { mkTrade } from "./helpers";

describe("csv", () => {
  it("serializes header exactly in spec column order", () => {
    const out = serializeCsv([]);
    expect(out.trim()).toBe(CSV_COLUMNS.join(","));
  });

  it("round-trips a trade set exactly (R11.3)", () => {
    const trades = [
      mkTrade({ id: "a1" }),
      mkTrade({
        id: "a2",
        direction: "short",
        exit_price: null,
        exit_time: null,
        risk_amount: 125.5,
        strategy: null,
        notes: 'has, commas and "quotes"\nand a newline',
      }),
      mkTrade({ id: "a3", symbol: "EURUSD", asset_class: "forex", fees: 0 }),
    ];
    const text = serializeCsv(trades);
    const parsed = parseCsv(text);
    expect(parsed.errors).toEqual([]);
    expect(parsed.trades).toEqual(trades);
  });

  it("reports invalid rows with line numbers and keeps valid ones", () => {
    const good = mkTrade({ id: "ok1" });
    const text = serializeCsv([good]);
    const broken = text + "bad-id,BTCUSDT,crypto,long,-5,,1,0,,2026-06-01T10:00:00.000Z,,,,,2026-06-01T10:00:00.000Z,2026-06-01T10:00:00.000Z\n";
    const parsed = parseCsv(broken);
    expect(parsed.trades).toHaveLength(1);
    expect(parsed.errors).toHaveLength(1);
    expect(parsed.errors[0].line).toBe(3);
  });

  it("rejects a file with a wrong header", () => {
    const parsed = parseCsv("foo,bar\n1,2\n");
    expect(parsed.trades).toEqual([]);
    expect(parsed.errors[0].line).toBe(1);
  });
});
