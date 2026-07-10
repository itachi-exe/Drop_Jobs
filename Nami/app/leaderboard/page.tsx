"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Medal, Trophy } from "lucide-react";
import { useStats } from "@/lib/client";
import type { GroupStat } from "@/lib/types";
import { normalizeRange } from "@/lib/range";
import { useDataVersion } from "@/components/Providers";
import { fmtNum, fmtPct, fmtPnl } from "@/lib/format";
import { Card, PnlText, Skeleton } from "@/components/ui";

type Board = "strategies" | "symbols";

function groupProfitFactor(g: GroupStat): number {
  if (g.grossLoss === 0) return g.grossProfit > 0 ? Infinity : 0;
  return g.grossProfit / g.grossLoss;
}

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return <Trophy className="h-4 w-4 text-warn" aria-hidden />;
  if (rank <= 3) return <Medal className="h-4 w-4 text-accent" aria-hidden />;
  return <span className="tnum font-mono text-xs text-muted">{rank}</span>;
}

function Leaderboard() {
  const search = useSearchParams();
  const range = normalizeRange(search.get("range"));
  const { version } = useDataVersion();
  const { data, loading, error } = useStats(range, version);
  const [board, setBoard] = useState<Board>("strategies");

  if (error) {
    return (
      <div className="rounded-xl border border-loss/40 bg-[rgba(239,68,68,0.08)] p-6 text-sm text-loss">
        Failed to load stats: {error}. Is the database reachable?
      </div>
    );
  }

  if (loading || !data) {
    return (
      <Card title="Leaderboard">
        <Skeleton className="mb-3 h-8 w-56" />
        <Skeleton className="h-64 w-full" />
      </Card>
    );
  }

  const currency = data.settings.base_currency;
  const rows = [...(board === "strategies" ? data.stats.byStrategy : data.stats.bySymbol)].sort(
    (a, b) => b.pnl - a.pnl,
  );

  const tab = (key: Board, label: string) => (
    <button
      type="button"
      onClick={() => setBoard(key)}
      aria-pressed={board === key}
      className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold transition-colors duration-200 ${
        board === key ? "bg-[rgba(27,146,255,0.12)] text-accent" : "text-muted hover:text-ink"
      }`}
    >
      {label}
    </button>
  );

  return (
    <Card
      title="Leaderboard"
      action={
        <div className="flex gap-1 rounded-lg border border-line p-0.5">
          {tab("strategies", "Strategies")}
          {tab("symbols", "Symbols")}
        </div>
      }
    >
      <p className="mb-3 text-xs text-muted">
        Your own {board} ranked by net PnL over the selected range.
      </p>
      {rows.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted">
          No closed trades in this range yet.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-[11px] uppercase tracking-wider text-muted">
                <th className="w-12 py-2 pr-2 font-medium">Rank</th>
                <th className="py-2 pr-4 font-medium">
                  {board === "strategies" ? "Strategy" : "Symbol"}
                </th>
                <th className="py-2 pr-4 text-right font-medium">Trades</th>
                <th className="py-2 pr-4 text-right font-medium">Win rate</th>
                <th className="py-2 pr-4 text-right font-medium">Profit factor</th>
                <th className="py-2 text-right font-medium">Net PnL</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((g, i) => (
                <tr
                  key={g.key}
                  className={`border-b border-line/50 transition-colors duration-200 hover:bg-surface-2 ${
                    i === 0 ? "bg-[rgba(27,146,255,0.05)]" : ""
                  }`}
                >
                  <td className="py-2.5 pr-2">
                    <RankBadge rank={i + 1} />
                  </td>
                  <td className="py-2.5 pr-4 font-medium">{g.key}</td>
                  <td className="tnum py-2.5 pr-4 text-right font-mono">{g.trades}</td>
                  <td className="tnum py-2.5 pr-4 text-right font-mono">{fmtPct(g.winRate)}</td>
                  <td className="tnum py-2.5 pr-4 text-right font-mono">
                    {fmtNum(groupProfitFactor(g))}
                  </td>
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
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Leaderboard />
    </Suspense>
  );
}
