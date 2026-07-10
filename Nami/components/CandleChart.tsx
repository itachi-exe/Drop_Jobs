"use client";

import { useEffect, useRef, useState } from "react";
import {
  CandlestickSeries,
  createChart,
  type IChartApi,
  type ISeriesApi,
  type UTCTimestamp,
} from "lightweight-charts";
import { WifiOff } from "lucide-react";
import type { Candle, IntervalKey } from "@/lib/candles";
import type { AssetClass } from "@/lib/types";

/**
 * Newspaper-style candles per itachi's spec: white chart, up candles white
 * with black border, down candles solid black, all wicks black.
 */
const CANDLE_STYLE = {
  upColor: "#FFFFFF",
  downColor: "#000000",
  borderUpColor: "#000000",
  borderDownColor: "#000000",
  wickUpColor: "#000000",
  wickDownColor: "#000000",
  borderVisible: true,
} as const;

const POLL_MS = 30_000;

export function CandleChart({
  symbol,
  assetClass,
  interval,
}: {
  symbol: string;
  assetClass?: AssetClass;
  interval: IntervalKey;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Chart lifecycle — recreated when the container mounts.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const chart = createChart(el, {
      autoSize: true,
      layout: {
        background: { color: "#FFFFFF" },
        textColor: "#000000",
        fontFamily: "var(--font-fira-code), ui-monospace, monospace",
        fontSize: 11,
      },
      grid: {
        vertLines: { color: "rgba(0, 0, 0, 0.07)" },
        horzLines: { color: "rgba(0, 0, 0, 0.07)" },
      },
      rightPriceScale: { borderColor: "rgba(0, 0, 0, 0.25)" },
      timeScale: {
        borderColor: "rgba(0, 0, 0, 0.25)",
        timeVisible: true,
        secondsVisible: false,
      },
      crosshair: {
        horzLine: { color: "#000000", labelBackgroundColor: "#000000" },
        vertLine: { color: "#000000", labelBackgroundColor: "#000000" },
      },
    });
    const series = chart.addSeries(CandlestickSeries, CANDLE_STYLE);
    chartRef.current = chart;
    seriesRef.current = series;
    return () => {
      chartRef.current = null;
      seriesRef.current = null;
      chart.remove();
    };
  }, []);

  // Data lifecycle — refetch on symbol/interval change, poll while mounted.
  useEffect(() => {
    let cancelled = false;
    let first = true;
    setLoading(true);
    setError(null);

    const load = async () => {
      try {
        const params = new URLSearchParams({ symbol, interval });
        if (assetClass) params.set("assetClass", assetClass);
        const res = await fetch(`/api/candles?${params.toString()}`);
        const json = (await res.json()) as { candles?: Candle[]; error?: string };
        if (cancelled) return;
        if (!res.ok || !json.candles) throw new Error(json.error ?? `candles ${res.status}`);
        seriesRef.current?.setData(
          json.candles.map((c) => ({ ...c, time: c.time as UTCTimestamp })),
        );
        if (first) {
          chartRef.current?.timeScale().fitContent();
          first = false;
        }
        setError(null);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "failed to load candles");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    const timer = setInterval(load, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [symbol, assetClass, interval]);

  if (error) {
    return (
      <div className="flex h-full min-h-[420px] flex-col items-center justify-center gap-3 rounded-lg border border-line bg-surface-2/40 p-8 text-center">
        <WifiOff className="h-8 w-8 text-muted" aria-hidden />
        <p className="text-sm font-medium">Live data unavailable for {symbol}</p>
        <p className="max-w-sm text-xs text-muted">
          {error}. The chart needs internet access to Binance/Yahoo Finance; everything else in
          Nami keeps working offline.
        </p>
      </div>
    );
  }

  return (
    <div className="relative h-full min-h-[420px] overflow-hidden rounded-lg bg-white">
      {loading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-white">
          <span className="text-xs text-black/50">Loading {symbol}…</span>
        </div>
      )}
      <div ref={containerRef} className="h-full w-full" />
    </div>
  );
}
