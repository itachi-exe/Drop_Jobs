import type { Trade } from "./types";
import { isClosed } from "./metrics";

export const RANGES = ["7d", "30d", "90d", "ytd", "all"] as const;
export type RangeKey = (typeof RANGES)[number];

export function normalizeRange(value: string | null | undefined): RangeKey {
  return RANGES.includes((value ?? "") as RangeKey) ? (value as RangeKey) : "all";
}

export function rangeStart(range: RangeKey, now: Date = new Date()): string | null {
  const DAY = 864e5;
  switch (range) {
    case "7d":
      return new Date(now.getTime() - 7 * DAY).toISOString();
    case "30d":
      return new Date(now.getTime() - 30 * DAY).toISOString();
    case "90d":
      return new Date(now.getTime() - 90 * DAY).toISOString();
    case "ytd":
      return new Date(Date.UTC(now.getUTCFullYear(), 0, 1)).toISOString();
    case "all":
      return null;
  }
}

/**
 * Closed trades are filtered by exit_time against the range; open trades are
 * always kept (journal shows them; stats exclude them anyway).
 */
export function filterByRange(trades: Trade[], range: RangeKey, now: Date = new Date()): Trade[] {
  const start = rangeStart(range, now);
  if (!start) return trades;
  return trades.filter((t) => (isClosed(t) ? t.exit_time >= start : true));
}
