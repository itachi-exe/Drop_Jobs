"use client";

import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";
import type { ClientStats } from "@/lib/client";
import { Card, Skeleton } from "@/components/ui";

const AXES = [
  { key: "entry", label: "Entry" },
  { key: "risk", label: "Risk" },
  { key: "exit", label: "Exit" },
  { key: "stability", label: "Stability" },
  { key: "tempo", label: "Tempo" },
] as const;

export function WaveScoreCard({
  stats,
  loading,
}: {
  stats: ClientStats | null;
  loading: boolean;
}) {
  if (loading || !stats) {
    return (
      <Card title="WaveScore Radar" className="min-h-[320px]">
        <Skeleton className="h-64 w-full" />
      </Card>
    );
  }

  const ws = stats.waveScore;
  const data = AXES.map(({ key, label }) => ({ axis: label, score: ws[key] }));

  return (
    <Card title="WaveScore Radar" className="flex min-h-[320px] flex-col">
      <div className="relative h-64 flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data} outerRadius="72%">
            <PolarGrid stroke="#232A3A" />
            <PolarAngleAxis dataKey="axis" tick={{ fill: "#8A93A6", fontSize: 11 }} />
            <Radar
              dataKey="score"
              stroke="#1B92FF"
              strokeWidth={2}
              fill="rgba(27,146,255,0.18)"
              dot={{ r: 2.5, fill: "#1B92FF" }}
              isAnimationActive={false}
            />
          </RadarChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="tnum font-mono text-4xl font-bold text-ink">{ws.overall}</span>
        </div>
      </div>
      <div className="grid grid-cols-5 gap-1 border-t border-line pt-3 text-center">
        {AXES.map(({ key, label }) => (
          <div key={key}>
            <p className="tnum font-mono text-sm font-semibold text-accent">{ws[key]}</p>
            <p className="text-[10px] uppercase tracking-wide text-muted">{label}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}
