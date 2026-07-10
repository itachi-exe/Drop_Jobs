"use client";

import type { ClientStats } from "@/lib/client";
import { fmtNum, fmtPct, fmtPnl } from "@/lib/format";
import { Card, PnlText, Skeleton } from "@/components/ui";

/** Tiny polyline of trades-per-day across the selected range (TraderWaves trade-count card). */
function TradeSparkline({ byDay }: { byDay: ClientStats["byDay"] }) {
  const counts = Object.keys(byDay)
    .sort()
    .map((d) => byDay[d].trades);
  if (counts.length < 2) return null;
  const w = 120;
  const h = 28;
  const max = Math.max(...counts);
  const points = counts
    .map((c, i) => {
      const x = (i / (counts.length - 1)) * w;
      const y = h - 2 - (max === 0 ? 0 : (c / max) * (h - 4));
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-7 w-full" preserveAspectRatio="none" aria-hidden>
      <polyline points={points} fill="none" stroke="#1B92FF" strokeWidth="1.5" />
    </svg>
  );
}

/** Blue/red proportion bar: avg win share vs avg loss share. */
function WinLossBar({ avgWin, avgLoss }: { avgWin: number; avgLoss: number }) {
  const total = avgWin + avgLoss;
  const winShare = total === 0 ? 0.5 : avgWin / total;
  return (
    <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-surface-2">
      <div className="bg-accent" style={{ width: `${winShare * 100}%` }} />
      <div className="bg-loss" style={{ width: `${(1 - winShare) * 100}%` }} />
    </div>
  );
}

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
        <TradeSparkline byDay={stats.byDay} />
        <p className="mt-1 text-xs text-muted">{stats.openCount} open position(s)</p>
      </Card>

      <Card className="col-span-2 md:col-span-1">
        <p className={label}>Avg Win / Loss</p>
        <p className={`${value} mt-1 text-ink`}>
          {stats.avgLoss === 0 ? "∞" : fmtNum(stats.avgWin / stats.avgLoss)}
        </p>
        <div className="mt-2">
          <WinLossBar avgWin={stats.avgWin} avgLoss={stats.avgLoss} />
        </div>
        <p className="mt-1.5 text-xs text-muted">
          <PnlText value={1}>{fmtPnl(stats.avgWin, currency)}</PnlText> vs{" "}
          <PnlText value={-1}>{fmtPnl(-stats.avgLoss, currency)}</PnlText>
        </p>
      </Card>
    </div>
  );
}
