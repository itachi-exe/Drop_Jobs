import { NextRequest, NextResponse } from "next/server";
import {
  candleSource,
  INTERVALS,
  normalizeInterval,
  type Candle,
  type CandleSource,
  type IntervalKey,
} from "@/lib/candles";
import type { AssetClass } from "@/lib/types";
import { ASSET_CLASSES } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// 60s in-memory cache: keeps us polite to Binance/Yahoo across UI polls.
const cache = new Map<string, { at: number; candles: Candle[] }>();
const TTL_MS = 60_000;

async function fromBinance(id: string, interval: IntervalKey): Promise<Candle[]> {
  const url = `https://api.binance.com/api/v3/klines?symbol=${encodeURIComponent(id)}&interval=${INTERVALS[interval].binance}&limit=500`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`binance ${res.status}`);
  const rows = (await res.json()) as [number, string, string, string, string, ...unknown[]][];
  return rows.map((r) => ({
    time: Math.floor(r[0] / 1000),
    open: Number(r[1]),
    high: Number(r[2]),
    low: Number(r[3]),
    close: Number(r[4]),
  }));
}

async function fromYahoo(id: string, interval: IntervalKey): Promise<Candle[]> {
  const spec = INTERVALS[interval];
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(id)}?interval=${spec.yahoo}&range=${spec.yahooRange}`;
  const res = await fetch(url, {
    cache: "no-store",
    headers: { "User-Agent": "Mozilla/5.0 (Nami trading journal)" },
  });
  if (!res.ok) throw new Error(`yahoo ${res.status}`);
  const json = (await res.json()) as {
    chart?: {
      result?: {
        timestamp?: number[];
        indicators?: {
          quote?: { open?: (number | null)[]; high?: (number | null)[]; low?: (number | null)[]; close?: (number | null)[] }[];
        };
      }[];
      error?: { description?: string } | null;
    };
  };
  const result = json.chart?.result?.[0];
  const quote = result?.indicators?.quote?.[0];
  if (!result?.timestamp || !quote) {
    throw new Error(json.chart?.error?.description ?? "yahoo: no data");
  }
  const candles: Candle[] = [];
  for (let i = 0; i < result.timestamp.length; i += 1) {
    const o = quote.open?.[i];
    const h = quote.high?.[i];
    const l = quote.low?.[i];
    const c = quote.close?.[i];
    if (o == null || h == null || l == null || c == null) continue; // Yahoo gaps
    candles.push({ time: result.timestamp[i], open: o, high: h, low: l, close: c });
  }
  return candles.slice(-500);
}

export async function GET(req: NextRequest) {
  const symbol = (req.nextUrl.searchParams.get("symbol") ?? "").toUpperCase().trim();
  if (!symbol) {
    return NextResponse.json({ error: "symbol is required" }, { status: 400 });
  }
  const interval = normalizeInterval(req.nextUrl.searchParams.get("interval"));
  const acRaw = req.nextUrl.searchParams.get("assetClass");
  const assetClass = ASSET_CLASSES.includes(acRaw as AssetClass)
    ? (acRaw as AssetClass)
    : undefined;
  const source: CandleSource = candleSource(symbol, assetClass);

  const key = `${source.provider}:${source.id}:${interval}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) {
    return NextResponse.json({ candles: hit.candles, source, cached: true });
  }

  try {
    const candles =
      source.provider === "binance"
        ? await fromBinance(source.id, interval)
        : await fromYahoo(source.id, interval);
    if (candles.length === 0) throw new Error("no candles returned");
    cache.set(key, { at: Date.now(), candles });
    return NextResponse.json({ candles, source, cached: false });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "fetch failed", source },
      { status: 502 },
    );
  }
}
