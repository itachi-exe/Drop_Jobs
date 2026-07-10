"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useStats } from "@/lib/client";
import type { GroupStat } from "@/lib/types";
import { normalizeRange } from "@/lib/range";
import { useDataVersion } from "@/components/Providers";
import { fmtPct, fmtPnl } from "@/lib/format";
import { Card, PnlText, Skeleton } from "@/components/ui";

/** Blue (long) vs red (short) share of a group's trades. */
function BiasBar({ group }: { group: GroupStat }) {
  const longShare = group.trades === 0 ? 0.5 : group.longs / group.trades;
  return (
    <div className="flex items-center gap-2">
      <div className="flex h-2 w-24 overflow-hidden rounded-full bg-surface-2">
        <div className="bg-accent" style={{ width: `${longShare * 100}%` }} />
        <div className="bg-loss" style={{ width: `${(1 - longShare) * 100}%` }} />
      </div>
      <span className="tnum font-mono text-[11px] text-muted">
        {Math.round(longShare * 100)}% L
      </span>
    </div>
  );
}

const ASSET_LABELS: Record<string, string> = {
  crypto: "Crypto",
  forex: "Forex",
  futures: "Futures",
  stocks: "Stocks",
};

function Markets() {
  const search = useSearchParams();
  const range = normalizeRange(search.get("range"));
  const { version } = useDataVersion();
  const { data, loading, error } = useStats(range, version);

  if (error) {
    return (
      <div className="rounded-xl border border-loss/40 bg-[rgba(239,68,68,0.08)] p-6 text-sm text-loss">
        Failed to load stats: {error}. Is the database reachable?
      </div>
    );
  }

  if (loading || !data) {
    return (
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <Skeleton className="mb-2 h-3 w-16" />
              <Skeleton className="h-7 w-24" />
            </Card>
          ))}
        </div>
        <Card title="Your markets">
          <Skeleton className="h-64 w-full" />
        </Card>
      </div>
    );
  }

  const currency = data.settings.base_currency;
  const classes = [...data.stats.byAssetClass].sort((a, b) => b.trades - a.trades);
  const symbols = [...data.stats.bySymbol].sort((a, b) => b.trades - a.trades);
  const totalTrades = data.stats.closedCount;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {classes.length === 0 ? (
          <Card className="col-span-2 xl:col-span-4">
            <p className="py-6 text-center text-sm text-muted">
              No closed trades in this range yet.
            </p>
          </Card>
        ) : (
          classes.map((g) => (
            <Card key={g.key}>
              <p className="text-xs font-medium uppercase tracking-wider text-muted">
                {ASSET_LABELS[g.key] ?? g.key}
              </p>
              <p className="tnum mt-1 font-mono text-2xl font-semibold">
                <PnlText value={g.pnl}>{fmtPnl(g.pnl, currency)}</PnlText>
              </p>
              <p className="mt-1 text-xs text-muted">
                {g.trades} trades ({totalTrades > 0 ? fmtPct(g.trades / totalTrades, 0) : "0%"} of
                volume) · {fmtPct(g.winRate)} win rate
              </p>
            </Card>
          ))
        )}
      </div>

      <Card title="Your markets">
        <p className="mb-3 text-xs text-muted">
          Every symbol you traded in the selected range — exposure, direction bias and outcome.
        </p>
        {symbols.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted">Nothing traded in this range.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-[11px] uppercase tracking-wider text-muted">
                  <th className="py-2 pr-4 font-medium">Symbol</th>
                  <th className="py-2 pr-4 text-right font-medium">Trades</th>
                  <th className="py-2 pr-4 font-medium">Long / Short bias</th>
                  <th className="py-2 pr-4 text-right font-medium">Win rate</th>
                  <th className="py-2 text-right font-medium">Net PnL</th>
                </tr>
              </thead>
              <tbody>
                {symbols.map((g) => (
                  <tr
                    key={g.key}
                    className="border-b border-line/50 transition-colors duration-200 hover:bg-surface-2"
                  >
                    <td className="py-2.5 pr-4 font-mono font-medium">
                      <Link
                        href={`/charts?symbol=${encodeURIComponent(g.key)}`}
                        className="cursor-pointer transition-colors duration-200 hover:text-accent"
                        title={`Open ${g.key} live chart`}
                      >
                        {g.key}
                      </Link>
                    </td>
                    <td className="tnum py-2.5 pr-4 text-right font-mono">{g.trades}</td>
                    <td className="py-2.5 pr-4">
                      <BiasBar group={g} />
                    </td>
                    <td className="tnum py-2.5 pr-4 text-right font-mono">{fmtPct(g.winRate)}</td>
                    <td className="py-2.5 text-right">
                      <PnlText value={g.pnl}>{fmtPnl(g.pnl, currency)}</PnlText>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Markets />
    </Suspense>
  );
}
