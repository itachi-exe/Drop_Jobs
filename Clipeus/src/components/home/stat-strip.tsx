const stats = [
  { value: "11", label: "Detection categories" },
  { value: "<2ms", label: "Median scan time" },
  { value: "0", label: "LLM calls made" },
  { value: "MIT", label: "License" },
];

export function StatStrip() {
  return (
    <div className="divide-accent/10 border-accent/10 bg-surface mx-auto mt-14 grid max-w-2xl grid-cols-2 divide-x rounded-2xl border sm:grid-cols-4 sm:divide-y-0">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="border-accent/10 flex flex-col items-center gap-1 border-b px-4 py-5 last:border-b-0 sm:border-b-0"
        >
          <span className="font-display text-xl font-semibold text-foreground sm:text-2xl">
            {stat.value}
          </span>
          <span className="text-center text-[11px] tracking-wide text-muted-foreground uppercase">
            {stat.label}
          </span>
        </div>
      ))}
    </div>
  );
}
