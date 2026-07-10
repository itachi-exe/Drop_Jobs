"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useStats, useTrades } from "@/lib/client";
import { normalizeRange } from "@/lib/range";
import { useDataVersion } from "@/components/Providers";
import { KpiRow } from "@/components/dashboard/KpiRow";
import { EquityCard } from "@/components/dashboard/EquityCard";
import { Winstreak } from "@/components/dashboard/Winstreak";
import { PnlCalendar } from "@/components/dashboard/PnlCalendar";
import { RecentTrades } from "@/components/dashboard/RecentTrades";
import { SideStats } from "@/components/dashboard/SideStats";
import { PerformanceCard } from "@/components/dashboard/PerformanceCard";
import { WaveScoreCard } from "@/components/dashboard/WaveScoreCard";
import { EmptyState } from "@/components/dashboard/EmptyState";

function Dashboard() {
  const search = useSearchParams();
  const range = normalizeRange(search.get("range"));
  const { version } = useDataVersion();
  const { data, loading, error } = useStats(range, version);
  const { trades, loading: tradesLoading } = useTrades(`range=${range}`, version);

  if (error) {
    return (
      <div className="rounded-xl border border-loss/40 bg-[rgba(239,68,68,0.08)] p-6 text-sm text-loss">
        Failed to load stats: {error}. Is the database reachable?
      </div>
    );
  }

  const stats = data?.stats ?? null;
  const settings = data?.settings ?? null;
  const currency = settings?.base_currency ?? "USD";

  if (!loading && stats && stats.closedCount === 0 && stats.openCount === 0) {
    return <EmptyState />;
  }

  return (
    <div className="flex flex-col gap-4">
      <KpiRow stats={stats} currency={currency} loading={loading} />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <EquityCard
            stats={stats}
            startingBalance={settings?.starting_balance ?? 0}
            currency={currency}
            loading={loading}
          />
        </div>
        <Winstreak stats={stats} loading={loading} />
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <PerformanceCard
          stats={stats}
          startingBalance={settings?.starting_balance ?? 0}
          currency={currency}
          loading={loading}
        />
        <WaveScoreCard stats={stats} loading={loading} />
        <SideStats stats={stats} currency={currency} loading={loading} />
      </div>
      <PnlCalendar
        byDay={stats?.byDay ?? null}
        currency={currency}
        startingBalance={settings?.starting_balance ?? 0}
        loading={loading}
      />
      <RecentTrades trades={trades} currency={currency} loading={tradesLoading} />
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Dashboard />
    </Suspense>
  );
}
