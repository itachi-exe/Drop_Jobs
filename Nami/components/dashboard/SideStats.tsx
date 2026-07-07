"use client";

import type { ClientStats } from "@/lib/client";
import { fmtDate, fmtDuration, fmtPct, fmtPnl } from "@/lib/format";
import { Card, PnlText, Skeleton } from "@/components/ui";

export function SideStats({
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
      <Card title="Risk & Trade Stats">
        <Skeleton className="h-40 w-full" />
      </Card>
    );
  }

  const rows: { label: string; value: React.ReactNode }[] = [
    {
      label: "Max Drawdown",
      value: (
        <PnlText value={-stats.maxDrawdown.abs}>
          {fmtPnl(-stats.maxDrawdown.abs, currency)} ({fmtPct(stats.maxDrawdown.pct)})
        </PnlText>
      ),
    },
    {
      label: "Best Day",
      value: stats.bestDay ? (
        <PnlText value={stats.bestDay.pnl}>
          {fmtPnl(stats.bestDay.pnl, currency)} · {fmtDate(stats.bestDay.date)}
        </PnlText>
      ) : (
        <span className="text-muted">—</span>
      ),
    },
    {
      label: "Worst Day",
      value: stats.worstDay ? (
        <PnlText value={stats.worstDay.pnl}>
          {fmtPnl(stats.worstDay.pnl, currency)} · {fmtDate(stats.worstDay.date)}
        </PnlText>
      ) : (
        <span className="text-muted">—</span>
      ),
    },
    {
      label: "Avg Trade Duration",
      value: <span className="tnum font-mono">{fmtDuration(stats.avgDurationMin)}</span>,
    },
    {
      label: "Expectancy / Trade",
      value: <PnlText value={stats.expectancy}>{fmtPnl(stats.expectancy, currency)}</PnlText>,
    },
  ];

  return (
    <Card title="Risk & Trade Stats">
      <dl className="divide-y divide-line/60">
        {rows.map(({ label, value }) => (
          <div key={label} className="flex items-center justify-between py-2.5 text-sm">
            <dt className="text-muted">{label}</dt>
            <dd className="font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
