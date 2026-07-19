/**
 * 4H Candle-2 scanner — NASDAQ / S&P 500 / DOW (CME futures feeds: 24h data,
 * matching how the indices are actually charted in the TTrades style).
 *
 * Mechanical rules straight from the methodology (see METHODOLOGY.md):
 * - C2 reversal closure: candle sweeps the previous 4H candle's high/low but
 *   closes back inside its range. "Forming" = the live candle currently
 *   qualifies but hasn't closed (the Early-C2 heads-up); "confirmed" = closed.
 * - HIGH PROBABILITY: the C2's sweep wick reached into an open 4H fair value
 *   gap (a valid point of interest per the model).
 *
 * 4H candles are aggregated from 1h data on UTC-aligned buckets
 * (00/04/08/12/16/20) — consistent, though bucket alignment may differ
 * slightly from a broker's 4H chart.
 */
import { NAMI_API } from "./tools";

const WATCHLIST = [
  { label: "NASDAQ (NQ)", symbol: "NQ=F" },
  { label: "S&P 500 (ES)", symbol: "ES=F" },
  { label: "DOW (YM)", symbol: "YM=F" },
] as const;

const POLL_MS = 5 * 60 * 1000;
const H4 = 4 * 3600;

export interface Candle4h {
  time: number; // bucket start, unix seconds UTC
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface Fvg {
  dir: "bullish" | "bearish";
  lo: number;
  hi: number;
  time: number; // formation time (3rd candle)
}

export interface C2Signal {
  dir: "bullish" | "bearish";
  status: "forming" | "confirmed";
  candle: Candle4h;
  prev: Candle4h;
  fvg: Fvg | null; // set ⇒ high probability
}

export function aggregate4h(oneHour: { time: number; open: number; high: number; low: number; close: number }[]): Candle4h[] {
  const buckets = new Map<number, Candle4h>();
  for (const c of oneHour) {
    const t = Math.floor(c.time / H4) * H4;
    const b = buckets.get(t);
    if (!b) {
      buckets.set(t, { time: t, open: c.open, high: c.high, low: c.low, close: c.close });
    } else {
      b.high = Math.max(b.high, c.high);
      b.low = Math.min(b.low, c.low);
      b.close = c.close;
    }
  }
  return [...buckets.values()].sort((a, b) => a.time - b.time);
}

/** Classic 3-candle FVG. Bullish: c[i-2].high < c[i].low. Zone stays open until fully traded through. */
export function findFvgs(candles: Candle4h[]): Fvg[] {
  const fvgs: Fvg[] = [];
  for (let i = 2; i < candles.length; i += 1) {
    const a = candles[i - 2];
    const c = candles[i];
    if (a.high < c.low) fvgs.push({ dir: "bullish", lo: a.high, hi: c.low, time: c.time });
    if (a.low > c.high) fvgs.push({ dir: "bearish", lo: c.high, hi: a.low, time: c.time });
  }
  // drop zones later price has fully traded through
  return fvgs.filter((z) => {
    for (const c of candles) {
      if (c.time <= z.time) continue;
      if (z.dir === "bullish" && c.low <= z.lo) return false;
      if (z.dir === "bearish" && c.high >= z.hi) return false;
    }
    return true;
  });
}

/** C2 reversal closure: sweep the previous candle's extreme, close back inside its range. */
export function detectC2(prev: Candle4h, c: Candle4h): "bullish" | "bearish" | null {
  if (c.low < prev.low && c.close > prev.low && c.close < prev.high) return "bullish";
  if (c.high > prev.high && c.close < prev.high && c.close > prev.low) return "bearish";
  return null;
}

/** Did the C2's sweep wick reach into a matching open FVG (excluding zones the C2 itself created)? */
export function fvgTapped(c: Candle4h, dir: "bullish" | "bearish", fvgs: Fvg[]): Fvg | null {
  for (const z of fvgs) {
    if (z.time >= c.time) continue;
    if (dir === "bullish" && z.dir === "bullish" && c.low <= z.hi && c.open > z.hi) return z;
    if (dir === "bearish" && z.dir === "bearish" && c.high >= z.lo && c.open < z.lo) return z;
  }
  return null;
}

export function scanSeries(candles4h: Candle4h[]): C2Signal[] {
  if (candles4h.length < 10) return [];
  const signals: C2Signal[] = [];
  const fvgs = findFvgs(candles4h);
  const live = candles4h[candles4h.length - 1];
  const lastClosed = candles4h[candles4h.length - 2];
  const beforeClosed = candles4h[candles4h.length - 3];

  const closedDir = detectC2(beforeClosed, lastClosed);
  if (closedDir) {
    signals.push({
      dir: closedDir,
      status: "confirmed",
      candle: lastClosed,
      prev: beforeClosed,
      fvg: fvgTapped(lastClosed, closedDir, fvgs),
    });
  }
  const formingDir = detectC2(lastClosed, live);
  if (formingDir) {
    signals.push({
      dir: formingDir,
      status: "forming",
      candle: live,
      prev: lastClosed,
      fvg: fvgTapped(live, formingDir, fvgs),
    });
  }
  return signals;
}

const fmt = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });

export function describeSignal(label: string, s: C2Signal): string {
  const head = s.fvg ? "🎯 HIGH-PROBABILITY Candle 2" : "🔔 Candle 2";
  const state =
    s.status === "confirmed"
      ? "CONFIRMED on the 4H close"
      : "forming — Early C2, not complete until the 4H candle closes";
  const sweep =
    s.dir === "bullish"
      ? `swept the previous 4H low (${fmt(s.prev.low)}) and is back inside at ${fmt(s.candle.close)}`
      : `swept the previous 4H high (${fmt(s.prev.high)}) and is back inside at ${fmt(s.candle.close)}`;
  const fvgLine = s.fvg
    ? `\nWick tapped an open 4H FVG ${fmt(s.fvg.lo)}–${fmt(s.fvg.hi)} — valid point of interest.`
    : "\nNo 4H FVG tapped — POI not confirmed on this timeframe.";
  return `${head} — ${label} 4H ${s.dir.toUpperCase()}\n${sweep}, ${state}.${fvgLine}`;
}

async function fetch4h(symbol: string): Promise<Candle4h[]> {
  const res = await fetch(`${NAMI_API}/api/candles?symbol=${encodeURIComponent(symbol)}&interval=1h`);
  if (!res.ok) throw new Error(`candles ${res.status}`);
  const json = (await res.json()) as { candles?: Candle4h[] };
  if (!json.candles) throw new Error("no candle data");
  return aggregate4h(json.candles);
}

const alerted = new Set<string>();

/** One pass over the watchlist. Returns alert lines (deduped) to push, plus a full status for /scan. */
export async function scanOnce(): Promise<{ alerts: string[]; report: string }> {
  const alerts: string[] = [];
  const reportLines: string[] = [];
  for (const { label, symbol } of WATCHLIST) {
    try {
      const candles = await fetch4h(symbol);
      const signals = scanSeries(candles);
      const last = candles[candles.length - 1];
      if (signals.length === 0) {
        reportLines.push(`${label}: no C2 on the 4H right now (last ${fmt(last.close)})`);
      }
      for (const s of signals) {
        reportLines.push(`${label}: ${s.status} ${s.dir} C2${s.fvg ? " + FVG tap (high probability)" : ""}`);
        const key = `${symbol}:${s.candle.time}:${s.dir}:${s.status}`;
        if (!alerted.has(key)) {
          alerted.add(key);
          alerts.push(describeSignal(label, s));
        }
      }
    } catch (e) {
      reportLines.push(`${label}: feed error (${e instanceof Error ? e.message : e})`);
    }
  }
  return { alerts, report: reportLines.join("\n") };
}

export function startScanner(send: (text: string) => Promise<unknown>): void {
  const tick = async () => {
    try {
      const { alerts } = await scanOnce();
      for (const a of alerts) await send(a);
      if (alerts.length > 0) console.log(`[scanner] pushed ${alerts.length} alert(s)`);
    } catch (e) {
      console.error("[scanner]", e);
    }
  };
  void tick();
  setInterval(tick, POLL_MS);
  console.log(`Scanner armed: ${WATCHLIST.map((w) => w.label).join(", ")} — 4H C2 + FVG, every ${POLL_MS / 60000}min.`);
}
