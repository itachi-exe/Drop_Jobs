"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ClientStats } from "@/lib/client";
import { fmtDate, fmtMoney } from "@/lib/format";
import { Card, CHART_TOOLTIP_STYLE, Skeleton } from "@/components/ui";

export function EquityCard({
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
  if (loading || !stats) {
    return (
      <Card title="Balance" className="min-h-[320px]">
        <Skeleton className="mb-3 h-8 w-40" />
        <Skeleton className="h-56 w-full" />
      </Card>
    );
  }

  const data = [
    { t: "start", equity: startingBalance },
    ...stats.equityCurve,
  ];
  const balance =
    stats.equityCurve.length > 0
      ? stats.equityCurve[stats.equityCurve.length - 1].equity
      : startingBalance;

  return (
    <Card title="Balance">
      <p className="tnum mb-4 font-mono text-[26px] font-semibold">{fmtMoney(balance, currency)}</p>
      <div className="h-56 md:h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 4 }}>
            <defs>
              <linearGradient id="equityFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(27,146,255,0.35)" />
                <stop offset="100%" stopColor="rgba(27,146,255,0)" />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#232A3A" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="t"
              tick={{ fill: "#8A93A6", fontSize: 11 }}
              tickFormatter={(v: string) => (v === "start" ? "" : fmtDate(v))}
              tickLine={false}
              axisLine={{ stroke: "#232A3A" }}
              minTickGap={48}
            />
            <YAxis
              tick={{ fill: "#8A93A6", fontSize: 11 }}
              tickFormatter={(v: number) => fmtMoney(v, currency).replace(/\.00$/, "")}
              tickLine={false}
              axisLine={false}
              width={72}
              domain={["auto", "auto"]}
            />
            <Tooltip
              contentStyle={CHART_TOOLTIP_STYLE}
              labelFormatter={(v) => (v === "start" ? "Start" : fmtDate(String(v)))}
              formatter={(value) => [fmtMoney(Number(value), currency), "Equity"]}
            />
            <Area
              type="monotone"
              dataKey="equity"
              stroke="#1B92FF"
              strokeWidth={2}
              fill="url(#equityFill)"
              dot={false}
              activeDot={{ r: 4, fill: "#1B92FF", stroke: "#050711" }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
