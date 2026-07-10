"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { DayStat } from "@/lib/types";
import { fmtPct, fmtPnlCompact } from "@/lib/format";
import { Card, PnlText, Skeleton } from "@/components/ui";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

interface Week {
  days: (string | null)[]; // YYYY-MM-DD or null when outside the month
  total: number;
  trades: number;
}

function buildWeeks(year: number, month: number, byDay: Record<string, DayStat>): Week[] {
  const first = new Date(Date.UTC(year, month, 1));
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  // Monday-start offset: JS getUTCDay() has Sunday=0
  const lead = (first.getUTCDay() + 6) % 7;
  const cells: (string | null)[] = Array.from({ length: lead }, () => null);
  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push(
      `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
    );
  }
  while (cells.length % 7 !== 0) cells.push(null);

  const weeks: Week[] = [];
  for (let i = 0; i < cells.length; i += 7) {
    const days = cells.slice(i, i + 7);
    let total = 0;
    let trades = 0;
    for (const d of days) {
      if (d && byDay[d]) {
        total += byDay[d].pnl;
        trades += byDay[d].trades;
      }
    }
    weeks.push({ days, total, trades });
  }
  return weeks;
}

function cellBackground(pnl: number, maxAbs: number): string {
  if (pnl === 0 || maxAbs === 0) return "";
  const alpha = 0.1 + 0.4 * Math.min(Math.abs(pnl) / maxAbs, 1);
  return pnl > 0 ? `rgba(27,146,255,${alpha})` : `rgba(239,68,68,${alpha})`;
}

export function PnlCalendar({
  byDay,
  currency,
  startingBalance,
  loading,
}: {
  byDay: Record<string, DayStat> | null;
  currency: string;
  startingBalance: number;
  loading: boolean;
}) {
  const router = useRouter();
  const now = new Date();
  const [ym, setYm] = useState<{ y: number; m: number }>({
    y: now.getUTCFullYear(),
    m: now.getUTCMonth(),
  });

  const weeks = useMemo(
    () => (byDay ? buildWeeks(ym.y, ym.m, byDay) : []),
    [byDay, ym],
  );
  const maxAbs = useMemo(() => {
    if (!byDay) return 0;
    const prefix = `${ym.y}-${String(ym.m + 1).padStart(2, "0")}`;
    return Math.max(
      0,
      ...Object.entries(byDay)
        .filter(([d]) => d.startsWith(prefix))
        .map(([, s]) => Math.abs(s.pnl)),
    );
  }, [byDay, ym]);

  // TraderWaves-style month header stats: Trades / Wins / Profits / Percent
  const monthStats = useMemo(() => {
    if (!byDay) return { trades: 0, wins: 0, pnl: 0 };
    const prefix = `${ym.y}-${String(ym.m + 1).padStart(2, "0")}`;
    let trades = 0;
    let wins = 0;
    let pnl = 0;
    for (const [d, s] of Object.entries(byDay)) {
      if (!d.startsWith(prefix)) continue;
      trades += s.trades;
      wins += s.wins;
      pnl += s.pnl;
    }
    return { trades, wins, pnl };
  }, [byDay, ym]);

  if (loading || !byDay) {
    return (
      <Card title="PnL Calendar">
        <Skeleton className="h-64 w-full" />
      </Card>
    );
  }

  const shift = (delta: number) =>
    setYm(({ y, m }) => {
      const d = new Date(Date.UTC(y, m + delta, 1));
      return { y: d.getUTCFullYear(), m: d.getUTCMonth() };
    });

  return (
    <Card
      title="PnL Calendar"
      action={
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-3 rounded-lg bg-[rgba(27,146,255,0.08)] px-3 py-1 md:flex">
            {(
              [
                ["Trades", <span key="t" className="text-accent">{monthStats.trades}</span>],
                ["Wins", <span key="w" className="text-accent">{monthStats.wins}</span>],
                [
                  "Profits",
                  <PnlText key="p" value={monthStats.pnl}>
                    {fmtPnlCompact(monthStats.pnl, currency)}
                  </PnlText>,
                ],
                [
                  "Percent",
                  <PnlText key="g" value={monthStats.pnl}>
                    {startingBalance > 0 ? fmtPct(monthStats.pnl / startingBalance, 2) : "—"}
                  </PnlText>,
                ],
              ] as const
            ).map(([label, node]) => (
              <div key={label} className="text-center">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                  {label}
                </p>
                <p className="tnum font-mono text-xs font-semibold">{node}</p>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => shift(-1)}
            aria-label="Previous month"
            className="cursor-pointer rounded-lg border border-line p-1 text-muted transition-colors duration-200 hover:bg-surface-2 hover:text-ink"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden />
          </button>
          <span className="min-w-[130px] text-center text-sm font-medium">
            {MONTHS[ym.m]} {ym.y}
          </span>
          <button
            type="button"
            onClick={() => shift(1)}
            aria-label="Next month"
            className="cursor-pointer rounded-lg border border-line p-1 text-muted transition-colors duration-200 hover:bg-surface-2 hover:text-ink"
          >
            <ChevronRight className="h-4 w-4" aria-hidden />
          </button>
        </div>
      }
    >
      <div className="overflow-x-auto">
        <div className="min-w-[640px]">
          <div className="grid grid-cols-[repeat(7,1fr)_88px] gap-1.5 pb-1.5">
            {WEEKDAYS.map((d) => (
              <div key={d} className="text-center text-[11px] font-medium uppercase text-muted">
                {d}
              </div>
            ))}
            <div className="text-center text-[11px] font-medium uppercase text-muted">Week</div>
          </div>
          {weeks.map((week, wi) => (
            <div key={wi} className="grid grid-cols-[repeat(7,1fr)_88px] gap-1.5 pb-1.5">
              {week.days.map((day, di) => {
                if (!day) return <div key={di} className="h-16 rounded-lg" />;
                const stat = byDay[day];
                const bg = stat ? cellBackground(stat.pnl, maxAbs) : "";
                return (
                  <button
                    key={di}
                    type="button"
                    onClick={() => router.push(`/journal?date=${day}`)}
                    aria-label={`Trades on ${day}`}
                    style={bg ? { backgroundColor: bg } : undefined}
                    className={`flex h-16 cursor-pointer flex-col items-start justify-between rounded-lg border border-line p-1.5 text-left transition-colors duration-200 hover:border-accent ${
                      stat ? "" : "bg-surface-2/40"
                    }`}
                  >
                    <span className="text-[11px] text-muted">{Number(day.slice(8))}</span>
                    {stat ? (
                      <>
                        <span
                          className={`tnum font-mono text-xs font-semibold ${
                            stat.pnl > 0 ? "text-accent" : stat.pnl < 0 ? "text-loss" : "text-muted"
                          }`}
                        >
                          {fmtPnlCompact(stat.pnl, currency)}
                        </span>
                        <span className="text-[10px] text-muted">
                          {startingBalance > 0 ? (
                            <>
                              <span
                                className={`tnum font-mono ${
                                  stat.pnl > 0
                                    ? "text-accent/80"
                                    : stat.pnl < 0
                                      ? "text-loss/80"
                                      : ""
                                }`}
                              >
                                {fmtPct(stat.pnl / startingBalance, 2)}
                              </span>
                              {` · ${stat.trades}`}
                            </>
                          ) : (
                            `${stat.trades} trade(s)`
                          )}
                        </span>
                      </>
                    ) : (
                      <span className="text-[10px] text-muted/60">—</span>
                    )}
                  </button>
                );
              })}
              <div
                className={`flex h-16 flex-col items-center justify-center rounded-lg border border-line bg-surface-2 ${
                  week.trades === 0 ? "opacity-50" : ""
                }`}
              >
                <span
                  className={`tnum font-mono text-xs font-semibold ${
                    week.total > 0 ? "text-accent" : week.total < 0 ? "text-loss" : "text-muted"
                  }`}
                >
                  {week.trades > 0 ? fmtPnlCompact(week.total, currency) : "—"}
                </span>
                <span className="text-[10px] text-muted">{week.trades} trades</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
