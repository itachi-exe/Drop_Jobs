import { describe, expect, it } from "vitest";
import { validateTradeInput } from "@/lib/validate";

const base = {
  symbol: "btcusdt",
  asset_class: "crypto",
  direction: "long",
  entry_price: 100,
  exit_price: 110,
  quantity: 2,
  fees: 1,
  risk_amount: 50,
  entry_time: "2026-06-01T10:00:00.000Z",
  exit_time: "2026-06-01T12:00:00.000Z",
  strategy: "Breakout",
  setup: null,
  notes: null,
};

describe("validateTradeInput", () => {
  it("accepts a valid input and uppercases the symbol", () => {
    const r = validateTradeInput(base);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value.symbol).toBe("BTCUSDT");
  });

  it("accepts an open trade (no exit price, no exit time)", () => {
    const r = validateTradeInput({ ...base, exit_price: null, exit_time: null });
    expect(r.ok).toBe(true);
  });

  it("rejects exit price without exit time (and vice versa)", () => {
    expect(validateTradeInput({ ...base, exit_time: null }).ok).toBe(false);
    expect(validateTradeInput({ ...base, exit_price: null }).ok).toBe(false);
  });

  it("rejects non-positive prices and quantity", () => {
    for (const patch of [{ entry_price: 0 }, { entry_price: -1 }, { quantity: 0 }, { exit_price: -3 }]) {
      const r = validateTradeInput({ ...base, ...patch });
      expect(r.ok).toBe(false);
    }
  });

  it("rejects negative fees, allows zero", () => {
    expect(validateTradeInput({ ...base, fees: -1 }).ok).toBe(false);
    expect(validateTradeInput({ ...base, fees: 0 }).ok).toBe(true);
  });

  it("rejects exit_time before entry_time with a field error", () => {
    const r = validateTradeInput({
      ...base,
      entry_time: "2026-06-01T12:00:00.000Z",
      exit_time: "2026-06-01T10:00:00.000Z",
    });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors)).toContain("exit_time");
  });

  it("rejects empty symbol, bad direction, bad asset class, bad dates", () => {
    expect(validateTradeInput({ ...base, symbol: "  " }).ok).toBe(false);
    expect(validateTradeInput({ ...base, direction: "sideways" }).ok).toBe(false);
    expect(validateTradeInput({ ...base, asset_class: "bonds" }).ok).toBe(false);
    expect(validateTradeInput({ ...base, entry_time: "yesterday" }).ok).toBe(false);
  });

  it("rejects non-object input", () => {
    expect(validateTradeInput(null).ok).toBe(false);
    expect(validateTradeInput("x").ok).toBe(false);
  });
});
