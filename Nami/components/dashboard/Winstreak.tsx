"use client";

import { Flame } from "lucide-react";
import type { ClientStats } from "@/lib/client";
import type { Streaks } from "@/lib/types";
import { Card, Skeleton } from "@/components/ui";

function StreakColumn({ label, streaks }: { label: string; streaks: Streaks }) {
  const { current, best, worst } = streaks;
  const color =
    current.type === "win" ? "text-accent" : current.type === "loss" ? "text-loss" : "text-muted";

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center gap-2">
        <span className={`tnum font-mono text-5xl font-bold ${color}`}>{current.count}</span>
        {current.type === "win" && current.count >= 3 && (
          <Flame className="h-7 w-7 text-warn" aria-hidden />
        )}
        <div className="flex flex-col gap-1">
          <span className="tnum rounded-md bg-[rgba(27,146,255,0.12)] px-2 py-0.5 text-center font-mono text-xs font-semibold text-accent">
            {best}
          </span>
          <span className="tnum rounded-md bg-[rgba(239,68,68,0.12)] px-2 py-0.5 text-center font-mono text-xs font-semibold text-loss">
            {worst}
          </span>
        </div>
      </div>
      <p className="text-sm text-muted">{label}</p>
    </div>
  );
}

export function Winstreak({ stats, loading }: { stats: ClientStats | null; loading: boolean }) {
  if (loading || !stats) {
    return (
      <Card title="Winstreak" className="min-h-[320px]">
        <Skeleton className="mb-4 h-16 w-24" />
        <Skeleton className="h-24 w-full" />
      </Card>
    );
  }

  const tradeStreaks: Streaks = {
    current: stats.currentStreak,
    best: stats.bestWinStreak,
    worst: stats.worstLossStreak,
  };

  return (
    <Card title="Winstreak" className="flex min-h-[320px] flex-col">
      <div className="grid flex-1 grid-cols-2 items-center gap-3 divide-x divide-line/60 py-4">
        <StreakColumn label="Days" streaks={stats.dayStreaks} />
        <StreakColumn label="Trades" streaks={tradeStreaks} />
      </div>
      <p className="border-t border-line pt-3 text-center text-xs text-muted">
        current streak · <span className="text-accent">best</span> /{" "}
        <span className="text-loss">worst</span> chips
      </p>
    </Card>
  );
}
