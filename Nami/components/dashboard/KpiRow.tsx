"use client";

import type { ClientStats } from "@/lib/client";
import { fmtNum, fmtPct, fmtPnl } from "@/lib/format";
import { Card, PnlText, Skeleton } from "@/components/ui";

function WinRateDonut({ rate }: { rate: number }) {
  const r = 16;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 40 40" className="h-10 w-10 -rotate-90" aria-hidden>
      <circle cx="20" cy="20" r={r} fill="none" stroke="#232A3A" strokeWidth="5" />
      <circle
        cx="20"
        cy="20"
        r={r}
        fill="none"
        stroke="#1B92FF"
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray={`${c * rate} ${c}`}
      />
    </svg>
  );
}

export function KpiRow({
  stats,
  currency,
  loading,
}: {
  stats: ClientStats | null;
  currency: string;
  loading: boolean;
}) {
  if (loading || !stats) {
    return (
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Card key={i}>
            <Skeleton className="mb-2 h-3 w-16" />
            <Skeleton className="h-7 w-24" />
          </Card>
        ))}
      </div>
    );
  }

  const label = "text-xs font-medium uppercase tracking-wider text-muted";
  const value = "tnum font-mono text-2xl font-semibold";

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
      <Card>
        <p className={label}>Net PnL</p>
        <p className={`${value} mt-1`}>
          <PnlText value={stats.netPnl}>{fmtPnl(stats.netPnl, currency)}</PnlText>
        </p>
        <p className="mt-1 text-xs text-muted">
          <PnlText value={stats.gainPct}>{fmtPct(stats.gainPct, 2)}</PnlText> on starting balance
        </p>
      </Card>

      <Card>
        <p className={label}>Win Rate</p>
        <div className="mt-1 flex items-center gap-3">
          <WinRateDonut rate={stats.winRate} />
          <div>
            <p className={value}>{fmtPct(stats.winRate)}</p>
            <p className="text-xs text-muted">of {stats.closedCount} closed</p>
          </div>
        </div>
      </Card>

      <Card>
        <p className={label}>Profit Factor</p>
        <p className={`${value} mt-1 text-ink`}>{fmtNum(stats.profitFactor)}</p>
        <p className="mt-1 text-xs text-muted">
          gross <PnlText value={1}>{fmtPnl(stats.grossProfit, currency)}</PnlText> /{" "}
          <PnlText value={-1}>{fmtPnl(-stats.grossLoss, currency)}</PnlText>
        </p>
      </Card>

      <Card>
        <p className={label}>Trades</p>
        <p className={`${value} mt-1 text-ink`}>{stats.closedCount}</p>
        <p className="mt-1 text-xs text-muted">{stats.openCount} open position(s)</p>
      </Card>

      <Card className="col-span-2 md:col-span-1">
        <p className={label}>Avg Win / Loss</p>
        <p className={`${value} mt-1 text-ink`}>
          {stats.avgLoss === 0 ? "∞" : fmtNum(stats.avgWin / stats.avgLoss)}
        </p>
        <p className="mt-1 text-xs text-muted">
          <PnlText value={1}>{fmtPnl(stats.avgWin, currency)}</PnlText> vs{" "}
          <PnlText value={-1}>{fmtPnl(-stats.avgLoss, currency)}</PnlText>
        </p>
      </Card>
    </div>
  );
}
