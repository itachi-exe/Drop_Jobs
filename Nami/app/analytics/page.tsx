"use client";

import { Suspense, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { GroupStat } from "@/lib/types";
import { fmtDate, fmtDuration, fmtPct, fmtPnl } from "@/lib/format";
import { normalizeRange } from "@/lib/range";
import { useStats } from "@/lib/client";
import { Card, CHART_TOOLTIP_STYLE, PnlText, Skeleton } from "@/components/ui";
import { useDataVersion } from "@/components/Providers";

const ACCENT = "#1B92FF";
const LOSS = "#EF4444";
const AXIS_TICK = { fill: "#8A93A6", fontSize: 11 } as const;
const barColor = (v: number) => (v >= 0 ? ACCENT : LOSS);

function PnlBars({
  data,
  layout = "horizontal",
  currency,
}: {
  data: GroupStat[];
  layout?: "horizontal" | "vertical";
  currency: string;
}) {
  if (data.length === 0) {
    return <p className="py-14 text-center text-sm text-muted">No data in this range.</p>;
  }
  const height = layout === "vertical" ? Math.max(180, data.length * 34) : 220;
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout={layout} margin={{ top: 4, right: 8, bottom: 0, left: 8 }}>
          <CartesianGrid stroke="#232A3A" strokeDasharray="3 3" />
          {/* Recharts doesn't traverse fragments when collecting axis children —
              each axis must be a DIRECT child of BarChart */}
          {layout === "vertical" ? (
            <XAxis type="number" tick={AXIS_TICK} tickLine={false} axisLine={false} />
          ) : (
            <XAxis dataKey="key" tick={AXIS_TICK} tickLine={false} axisLine={{ stroke: "#232A3A" }} />
          )}
          {layout === "vertical" ? (
            <YAxis
              type="category"
              dataKey="key"
              tick={AXIS_TICK}
              tickLine={false}
              axisLine={false}
              width={80}
            />
          ) : (
            <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} width={60} />
          )}
          <Tooltip
            contentStyle={CHART_TOOLTIP_STYLE}
            cursor={{ fill: "rgba(27,146,255,0.06)" }}
            formatter={(value, _name, item) => {
              const g = item?.payload as GroupStat | undefined;
              return [
                `${fmtPnl(Number(value), currency)} · ${g?.trades ?? 0} trades · ${fmtPct(g?.winRate ?? 0)} win`,
                "PnL",
              ];
            }}
          />
          <Bar dataKey="pnl" radius={4}>
            {data.map((g) => (
              <Cell key={g.key} fill={barColor(g.pnl)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

const DURATION_TICKS = [5, 30, 60, 240, 1440, 4320];

function Analytics() {
  const search = useSearchParams();
  const range = normalizeRange(search.get("range"));
  const { version } = useDataVersion();
  const { data, loading, error } = useStats(range, version);

  const stats = data?.stats ?? null;
  const currency = data?.settings.base_currency ?? "USD";

  const cumulative = useMemo(() => {
    if (!stats || !data) return [];
    return stats.equityCurve.map((p) => ({
      t: p.t,
      pnl: p.equity - data.settings.starting_balance,
    }));
  }, [stats, data]);

  const topSymbols = useMemo(
    () =>
      stats
        ? [...stats.bySymbol].sort((a, b) => Math.abs(b.pnl) - Math.abs(a.pnl)).slice(0, 10)
        : [],
    [stats],
  );
  const topStrategies = useMemo(
    () =>
      stats
        ? [...stats.byStrategy].sort((a, b) => Math.abs(b.pnl) - Math.abs(a.pnl)).slice(0, 10)
        : [],
    [stats],
  );

  if (error) {
    return (
      <div className="rounded-xl border border-loss/40 bg-[rgba(239,68,68,0.08)] p-6 text-sm text-loss">
        Failed to load analytics: {error}
      </div>
    );
  }

  if (loading || !stats) {
    return (
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i}>
            <Skeleton className="mb-3 h-3 w-32" />
            <Skeleton className="h-52 w-full" />
          </Card>
        ))}
      </div>
    );
  }

  const scatterWins = stats.durationScatter.filter((d) => d.pnl > 0);
  const scatterLosses = stats.durationScatter.filter((d) => d.pnl <= 0);
  const maxMinutes = Math.max(...stats.durationScatter.map((d) => d.minutes), 60);

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      <Card title="Cumulative PnL" className="xl:col-span-2">
        {cumulative.length === 0 ? (
          <p className="py-14 text-center text-sm text-muted">No closed trades in this range.</p>
        ) : (
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={cumulative} margin={{ top: 4, right: 8, bottom: 0, left: 8 }}>
                <CartesianGrid stroke="#232A3A" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="t"
                  tick={AXIS_TICK}
                  tickFormatter={(v: string) => fmtDate(v)}
                  tickLine={false}
                  axisLine={{ stroke: "#232A3A" }}
                  minTickGap={48}
                />
                <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} width={70} />
                <Tooltip
                  contentStyle={CHART_TOOLTIP_STYLE}
                  labelFormatter={(v) => fmtDate(String(v))}
                  formatter={(value) => [fmtPnl(Number(value), currency), "Cumulative PnL"]}
                />
                <Line type="monotone" dataKey="pnl" stroke={ACCENT} strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      <Card title="PnL by Symbol (top 10)">
        <PnlBars data={topSymbols} layout="vertical" currency={currency} />
      </Card>

      <Card title="PnL by Strategy (top 10)">
        <PnlBars data={topStrategies} layout="vertical" currency={currency} />
      </Card>

      <Card title="Performance by Weekday">
        <PnlBars data={stats.byWeekday} currency={currency} />
      </Card>

      <Card title="Performance by Entry Hour (UTC)">
        <PnlBars data={stats.byHour} currency={currency} />
      </Card>

      <Card title="Duration vs Profit">
        {stats.durationScatter.length === 0 ? (
          <p className="py-14 text-center text-sm text-muted">No closed trades in this range.</p>
        ) : (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 8, right: 12, bottom: 4, left: 8 }}>
                <CartesianGrid stroke="#232A3A" strokeDasharray="3 3" />
                <XAxis
                  type="number"
                  dataKey="minutes"
                  name="Duration"
                  scale="log"
                  domain={[1, Math.max(maxMinutes * 1.2, 60)]}
                  ticks={DURATION_TICKS.filter((t) => t <= maxMinutes * 1.5)}
                  tickFormatter={(v: number) => fmtDuration(v)}
                  tick={AXIS_TICK}
                  tickLine={false}
                  axisLine={{ stroke: "#232A3A" }}
                />
                <YAxis
                  type="number"
                  dataKey="pnl"
                  name="PnL"
                  tick={AXIS_TICK}
                  tickLine={false}
                  axisLine={false}
                  width={70}
                />
                <Tooltip
                  contentStyle={CHART_TOOLTIP_STYLE}
                  cursor={{ strokeDasharray: "3 3", stroke: "#232A3A" }}
                  formatter={(value, name) =>
                    name === "Duration"
                      ? [fmtDuration(Number(value)), "Duration"]
                      : [fmtPnl(Number(value), currency), "PnL"]
                  }
                />
                <Scatter data={scatterWins} fill={ACCENT} fillOpacity={0.75} />
                <Scatter data={scatterLosses} fill={LOSS} fillOpacity={0.75} />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      <Card title="R-Multiple Distribution">
        {stats.rHistogram.every((b) => b.count === 0) ? (
          <p className="py-14 text-center text-sm text-muted">
            Log risk amounts on trades to unlock R-multiple analysis.
          </p>
        ) : (
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.rHistogram} margin={{ top: 4, right: 8, bottom: 0, left: 8 }}>
                <CartesianGrid stroke="#232A3A" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="bucket" tick={AXIS_TICK} tickLine={false} axisLine={{ stroke: "#232A3A" }} />
                <YAxis allowDecimals={false} tick={AXIS_TICK} tickLine={false} axisLine={false} width={40} />
                <Tooltip
                  contentStyle={CHART_TOOLTIP_STYLE}
                  cursor={{ fill: "rgba(27,146,255,0.06)" }}
                  formatter={(value) => [`${value} trades`, "Count"]}
                />
                <Bar dataKey="count" radius={4}>
                  {stats.rHistogram.map((b) => (
                    <Cell
                      key={b.bucket}
                      fill={b.bucket.startsWith("-") || b.bucket.startsWith("≤") ? LOSS : ACCENT}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      <Card title="Long vs Short" className="xl:col-span-2">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {(
            [
              { label: "Long", stat: stats.longStats, chip: "text-accent bg-[rgba(27,146,255,0.12)]" },
              { label: "Short", stat: stats.shortStats, chip: "text-loss bg-[rgba(239,68,68,0.12)]" },
            ] as const
          ).map(({ label, stat, chip }) => (
            <div
              key={label}
              className="flex items-center justify-between rounded-lg border border-line bg-surface-2 px-4 py-3"
            >
              <span className={`rounded-md px-2 py-1 text-xs font-semibold uppercase ${chip}`}>
                {label}
              </span>
              <div className="flex items-center gap-6 text-sm">
                <div className="text-right">
                  <p className="tnum font-mono font-semibold">{stat.count}</p>
                  <p className="text-xs text-muted">trades</p>
                </div>
                <div className="text-right">
                  <p className="tnum font-mono font-semibold">{fmtPct(stat.winRate)}</p>
                  <p className="text-xs text-muted">win rate</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">
                    <PnlText value={stat.netPnl}>{fmtPnl(stat.netPnl, currency)}</PnlText>
                  </p>
                  <p className="text-xs text-muted">net PnL</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Analytics />
    </Suspense>
  );
}
