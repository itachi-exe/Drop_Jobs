import { useState, useMemo } from "react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

const RANGES = [
  { id: "7d", label: "7D", days: 7 },
  { id: "30d", label: "30D", days: 30 },
  { id: "all", label: "ALL", days: 90 },
];

function TrendTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-hairline-strong bg-ink-raised px-3 py-2 font-mono text-[12px]">
      <div className="text-paper-faint">{label}</div>
      <div className="mt-1 text-signal">{payload[0].value}% active</div>
    </div>
  );
}

export default function TrendChart({ data, accent = "var(--color-signal)" }) {
  const [range, setRange] = useState("30d");
  const activeRange = RANGES.find((r) => r.id === range);
  const sliced = useMemo(() => data.slice(-activeRange.days), [data, activeRange]);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <span className="font-mono text-[11px] uppercase tracking-wider text-paper-faint">
          Composability trend · active %
        </span>
        <div className="flex items-center gap-1 rounded-full border border-hairline p-1">
          {RANGES.map((r) => (
            <button
              key={r.id}
              onClick={() => setRange(r.id)}
              className={`rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${
                range === r.id ? "bg-paper text-ink" : "text-paper-faint hover:text-paper"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={sliced} margin={{ top: 4, right: 8, left: -12, bottom: 0 }}>
            <CartesianGrid stroke="rgba(245,245,240,0.06)" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fill: "rgba(245,245,240,0.4)", fontSize: 11, fontFamily: "IBM Plex Mono" }}
              tickLine={false}
              axisLine={{ stroke: "rgba(245,245,240,0.1)" }}
              minTickGap={40}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fill: "rgba(245,245,240,0.4)", fontSize: 11, fontFamily: "IBM Plex Mono" }}
              tickLine={false}
              axisLine={false}
              width={36}
            />
            <Tooltip content={<TrendTooltip />} />
            <Line type="monotone" dataKey="active" stroke={accent} strokeWidth={2} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
