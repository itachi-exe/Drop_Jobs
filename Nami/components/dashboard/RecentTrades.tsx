"use client";

import { StickyNote } from "lucide-react";
import type { ClosedTrade, Trade } from "@/lib/types";
import { durationMin, isClosed, pnl, rMultiple } from "@/lib/metrics";
import { fmtDateTime, fmtDuration, fmtNum, fmtPnl, fmtPrice } from "@/lib/format";
import { Card, DirectionChip, PnlText, Skeleton } from "@/components/ui";
import { useDrawer } from "@/components/Providers";

export function RecentTrades({
  trades,
  currency,
  loading,
}: {
  trades: Trade[] | null;
  currency: string;
  loading: boolean;
}) {
  const drawer = useDrawer();

  if (loading || !trades) {
    return (
      <Card title="Recent Trades">
        <Skeleton className="h-48 w-full" />
      </Card>
    );
  }

  const recent = trades.filter(isClosed).slice(0, 8) as ClosedTrade[];

  return (
    <Card title="Recent Trades">
      {recent.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted">No closed trades in this range.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-[11px] uppercase tracking-wider text-muted">
                <th className="pb-2 pr-3 font-medium">Closed</th>
                <th className="pb-2 pr-3 font-medium">Symbol</th>
                <th className="pb-2 pr-3 font-medium">Side</th>
                <th className="pb-2 pr-3 font-medium">Entry → Exit</th>
                <th className="pb-2 pr-3 text-right font-medium">Qty</th>
                <th className="pb-2 pr-3 text-right font-medium">PnL</th>
                <th className="pb-2 pr-3 text-right font-medium">R</th>
                <th className="pb-2 pr-3 text-right font-medium">Duration</th>
                <th className="pb-2 font-medium">Strategy</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((t) => {
                const p = pnl(t);
                const r = rMultiple(t);
                return (
                  <tr
                    key={t.id}
                    onClick={() => drawer.openEdit(t)}
                    className="cursor-pointer border-b border-line/60 transition-colors duration-200 last:border-0 hover:bg-surface-2"
                  >
                    <td className="py-2.5 pr-3 text-muted">{fmtDateTime(t.exit_time)}</td>
                    <td className="py-2.5 pr-3 font-mono font-medium">{t.symbol}</td>
                    <td className="py-2.5 pr-3">
                      <DirectionChip direction={t.direction} />
                    </td>
                    <td className="tnum py-2.5 pr-3 font-mono text-muted">
                      {fmtPrice(t.entry_price)} → {fmtPrice(t.exit_price)}
                    </td>
                    <td className="tnum py-2.5 pr-3 text-right font-mono">{fmtNum(t.quantity, 4)}</td>
                    <td className="py-2.5 pr-3 text-right font-semibold">
                      <PnlText value={p}>{fmtPnl(p, currency)}</PnlText>
                    </td>
                    <td className="tnum py-2.5 pr-3 text-right font-mono text-muted">
                      {r === null ? "—" : `${fmtNum(r, 2)}R`}
                    </td>
                    <td className="tnum py-2.5 pr-3 text-right font-mono text-muted">
                      {fmtDuration(durationMin(t))}
                    </td>
                    <td className="py-2.5">
                      <span className="flex items-center gap-1.5 text-muted">
                        {t.strategy ?? "—"}
                        {t.notes && <StickyNote className="h-3.5 w-3.5" aria-label="Has notes" />}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
