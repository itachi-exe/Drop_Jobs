import { SurfaceCard } from "@/components/cards/SurfaceCard";

type MetricCardProps = {
  label: string;
  value: string;
  detail: string;
};

export function MetricCard({ label, value, detail }: MetricCardProps) {
  return (
    <SurfaceCard>
      <p className="text-sm text-muted">{label}</p>
      <div className="mt-4 flex items-end justify-between gap-4">
        <p className="min-w-0 break-words text-3xl font-semibold tracking-tight text-white">{value}</p>
        <span className="shrink-0 rounded-full border border-line-700 bg-black/30 px-2.5 py-1 font-mono text-[11px] text-muted">
          {detail}
        </span>
      </div>
    </SurfaceCard>
  );
}
