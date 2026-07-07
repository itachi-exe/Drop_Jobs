import type { Trade } from "@/lib/types";

let counter = 0;

/** Closed long BTC trade, +$500 gross, $10 fees by default. */
export function mkTrade(overrides: Partial<Trade> = {}): Trade {
  counter += 1;
  return {
    id: `t-${counter}`,
    symbol: "BTCUSDT",
    asset_class: "crypto",
    direction: "long",
    entry_price: 100,
    exit_price: 150,
    quantity: 10,
    fees: 10,
    risk_amount: null,
    entry_time: "2026-06-01T10:00:00.000Z",
    exit_time: "2026-06-01T12:00:00.000Z",
    strategy: "Breakout",
    setup: null,
    notes: null,
    created_at: "2026-06-01T12:00:00.000Z",
    updated_at: "2026-06-01T12:00:00.000Z",
    ...overrides,
  };
}

export function resetCounter(): void {
  counter = 0;
}
