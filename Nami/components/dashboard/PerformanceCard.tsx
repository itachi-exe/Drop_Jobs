"use client";

import { useState } from "react";
import type { ClientStats } from "@/lib/client";
import { fmtMoney, fmtNum, fmtPct, fmtPnl } from "@/lib/format";
import { Card, PnlText, Skeleton } from "@/components/ui";

const PERIODS = [
  { key: "dailyPct", label: "Daily" },
  { key: "weeklyPct", label: "Weekly" },
  { key: "monthlyPct", label: "Monthly" },
  { key: "annualizedPct", label: "Annualized" },
] as const;

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-1 mt-4 text-[11px] font-semibold uppercase tracking-wider text-muted">
      {children}
    </p>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-1.5 text-sm">
      <span className="text-muted">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

export function PerformanceCard({
  stats,
  startingBalance,
  currency,
  loading,
}: {
  stats: ClientStats | null;
  startingBalance: number;
  currency: string;
  loading: boolean;
}) {
  const [unit, setUnit] = useState<"pct" | "abs">("pct");

  if (loading || !stats) {
    return (
      <Card title="Performance" className="min-h-[320px]">
        <Skeleton className="mb-4 h-10 w-32" />
        <Skeleton className="h-48 w-full" />
      </Card>
    );
  }

  const toggleBtn = (key: "pct" | "abs", label: string) => (
    <button
      type="button"
      onClick={() => setUnit(key)}
      aria-pressed={unit === key}
      className={`cursor-pointer rounded-md px-2 py-0.5 text-xs font-semibold transition-colors duration-200 ${
        unit === key ? "bg-[rgba(27,146,255,0.12)] text-accent" : "text-muted hover:text-ink"
      }`}
    >
      {label}
    </button>
  );

  return (
    <Card title="Performance" className="flex min-h-[320px] flex-col">
      <div className="flex items-start justify-between border-l-2 border-accent pl-3">
        <div>
          <p className="text-xs uppercase tracking-wider text-muted">Gain %</p>
          <p className="tnum font-mono text-xl font-semibold">
            <PnlText value={stats.gainPct}>{fmtPct(stats.gainPct, 2)}</PnlText>
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-wider text-muted">Net P&L</p>
          <p className="tnum font-mono text-xl font-semibold">
            <PnlText value={stats.netPnl}>{fmtPnl(stats.netPnl, currency)}</PnlText>
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
          Period Returns
        </p>
        <div className="flex gap-1 rounded-lg border border-line p-0.5">
          {toggleBtn("pct", "%")}
          {toggleBtn("abs", currency === "USD" ? "$" : currency)}
        </div>
      </div>
      <div className="mt-2 grid grid-cols-4 gap-2 rounded-lg bg-surface-2 p-2 text-center">
        {PERIODS.map(({ key, label }) => {
          const pct = stats.periodReturns[key];
          return (
            <div key={key}>
              <p className="text-[10px] uppercase tracking-wide text-muted">{label}</p>
              <p className="tnum font-mono text-xs font-semibold">
                <PnlText value={pct}>
                  {unit === "pct"
                    ? fmtPct(pct, 2)
                    : fmtPnl(pct * startingBalance, currency)}
                </PnlText>
              </p>
            </div>
          );
        })}
      </div>

      <SectionLabel>Risk</SectionLabel>
      <div className="divide-y divide-line/60">
        <Row
          label="Max Balance Drawdown"
          value={
            <PnlText value={-stats.maxDrawdown.abs}>{fmtPct(stats.maxDrawdown.pct, 2)}</PnlText>
          }
        />
        <Row
          label="Current Balance"
          value={<span className="tnum font-mono">{fmtMoney(stats.currentBalance, currency)}</span>}
        />
        <Row
          label="Highest Balance"
          value={<span className="tnum font-mono">{fmtMoney(stats.highestBalance, currency)}</span>}
        />
      </div>

      <SectionLabel>Capital Flows</SectionLabel>
      <div className="divide-y divide-line/60">
        <Row
          label="Fees & Commissions"
          value={<PnlText value={-stats.totalFees}>{fmtPnl(-stats.totalFees, currency)}</PnlText>}
        />
      </div>

      <SectionLabel>Trade Stats</SectionLabel>
      <div className="divide-y divide-line/60">
        <Row label="Win rate" value={<span className="tnum font-mono text-accent">{fmtPct(stats.winRate)}</span>} />
        <Row label="Profit Factor" value={<span className="tnum font-mono text-accent">{fmtNum(stats.profitFactor)}</span>} />
        <Row
          label="Avg Win / Avg Loss"
          value={
            <span className="tnum font-mono">
              <PnlText value={1}>{fmtPnl(stats.avgWin, currency)}</PnlText>{" "}
              <span className="text-muted">/</span>{" "}
              <PnlText value={-1}>{fmtPnl(-stats.avgLoss, currency)}</PnlText>
            </span>
          }
        />
      </div>
    </Card>
  );
}
