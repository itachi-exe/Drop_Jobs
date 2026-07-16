import { cn } from "@/lib/utils/cn";

const tones = {
  clean: "bg-success/15 text-success border-success/25",
  suspicious: "bg-warning/15 text-warning border-warning/25",
  high_risk: "bg-danger/15 text-danger border-danger/25",
  neutral: "bg-white/5 text-muted border-white/10",
  accent: "bg-accent-soft text-accent border-accent/25",
} as const;

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: keyof typeof tones;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide uppercase",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
