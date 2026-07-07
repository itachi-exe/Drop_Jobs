"use client";

import { useCallback, useEffect, useState } from "react";
import type { AppSettings, Stats, Trade } from "./types";
import type { RangeKey } from "./range";

/** Stats as they arrive over JSON (profitFactor "inf" sentinel mapped back). */
export type ClientStats = Stats;

export interface StatsPayload {
  stats: ClientStats;
  settings: AppSettings;
  range: RangeKey;
}

function reviveStats(json: {
  stats: Omit<Stats, "profitFactor"> & { profitFactor: number | "inf" };
  settings: AppSettings;
  range: RangeKey;
}): StatsPayload {
  return {
    ...json,
    stats: {
      ...json.stats,
      profitFactor: json.stats.profitFactor === "inf" ? Infinity : json.stats.profitFactor,
    },
  };
}

export function useStats(range: RangeKey, version: number) {
  const [data, setData] = useState<StatsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`/api/stats?range=${range}`)
      .then((r) => {
        if (!r.ok) throw new Error(`stats ${r.status}`);
        return r.json();
      })
      .then((json) => {
        if (!cancelled) {
          setData(reviveStats(json));
          setError(null);
        }
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [range, version]);

  return { data, loading, error };
}

export function useTrades(query: string, version: number) {
  const [trades, setTrades] = useState<Trade[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`/api/trades${query ? `?${query}` : ""}`)
      .then((r) => {
        if (!r.ok) throw new Error(`trades ${r.status}`);
        return r.json();
      })
      .then((json: { trades: Trade[] }) => {
        if (!cancelled) {
          setTrades(json.trades);
          setError(null);
        }
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [query, version]);

  return { trades, loading, error };
}

export function useRefetch(): [number, () => void] {
  const [version, setVersion] = useState(0);
  const bump = useCallback(() => setVersion((v) => v + 1), []);
  return [version, bump];
}
