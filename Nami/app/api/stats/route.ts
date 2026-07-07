import { NextRequest, NextResponse } from "next/server";
import { getSettings, listTrades } from "@/lib/db";
import { computeStats } from "@/lib/metrics";
import { filterByRange, normalizeRange } from "@/lib/range";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(req: NextRequest) {
  const range = normalizeRange(req.nextUrl.searchParams.get("range"));
  const settings = getSettings();
  const trades = filterByRange(listTrades(), range);
  const stats = computeStats(trades, settings.starting_balance);
  return NextResponse.json({
    stats: {
      ...stats,
      // JSON has no Infinity; the client maps "inf" back
      profitFactor: Number.isFinite(stats.profitFactor) ? stats.profitFactor : "inf",
    },
    settings,
    range,
  });
}
