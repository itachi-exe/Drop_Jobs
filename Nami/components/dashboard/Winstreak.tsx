"use client";

import { Flame } from "lucide-react";
import type { ClientStats } from "@/lib/client";
import { Card, Skeleton } from "@/components/ui";

export function Winstreak({ stats, loading }: { stats: ClientStats | null; loading: boolean }) {
  if (loading || !stats) {
    return (
      <Card title="Winstreak" className="min-h-[320px]">
        <Skeleton className="mb-4 h-16 w-24" />
        <Skeleton className="h-24 w-full" />
      </Card>
    );
  }

  const { currentStreak, bestWinStreak, worstLossStreak } = stats;
  const color =
    currentStreak.type === "win"
      ? "text-accent"
      : currentStreak.type === "loss"
        ? "text-loss"
        : "text-muted";

  return (
    <Card title="Winstreak" className="flex min-h-[320px] flex-col">
      <div className="flex flex-1 flex-col items-center justify-center gap-1 py-4">
        <div className="flex items-center gap-2">
          <span className={`tnum font-mono text-6xl font-bold ${color}`}>
            {currentStreak.count}
          </span>
          {currentStreak.type === "win" && currentStreak.count >= 3 && (
            <Flame className="h-8 w-8 text-warn" aria-hidden />
          )}
        </div>
        <p className="text-sm text-muted">
          {currentStreak.type === "none"
            ? "no active streak"
            : `consecutive ${currentStreak.type === "win" ? "wins" : "losses"}`}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3 border-t border-line pt-4">
        <div className="text-center">
          <p className="tnum font-mono text-2xl font-semibold text-accent">{bestWinStreak}</p>
          <p className="text-xs text-muted">best win streak</p>
        </div>
        <div className="text-center">
          <p className="tnum font-mono text-2xl font-semibold text-loss">{worstLossStreak}</p>
          <p className="text-xs text-muted">worst loss streak</p>
        </div>
      </div>
    </Card>
  );
}
