import { PieChart, Pie, Cell } from "recharts";

function Donut({ active, idle, size }) {
  const data = [
    { name: "Active", value: active },
    { name: "Idle", value: idle },
  ];

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <PieChart width={size} height={size}>
        <Pie
          data={data}
          dataKey="value"
          innerRadius={size / 2 - 10}
          outerRadius={size / 2}
          startAngle={90}
          endAngle={-270}
          stroke="none"
        >
          <Cell fill="var(--color-signal)" />
          <Cell fill="rgba(245,245,240,0.14)" />
        </Pie>
      </PieChart>
      <div className="absolute inset-0 flex items-center justify-center font-mono text-[13px] text-paper">
        {active}%
      </div>
    </div>
  );
}

function Bar({ active, idle }) {
  return (
    <div>
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-hairline">
        <div className="h-full bg-signal" style={{ width: `${active}%` }} />
      </div>
      <div className="mt-2 flex justify-between font-mono text-[12px] text-paper-faint">
        <span className="text-signal">{active}% active</span>
        <span>{idle}% idle</span>
      </div>
    </div>
  );
}

export default function CompositionRatio({ active, idle, size = 72, variant = "donut" }) {
  if (variant === "bar") return <Bar active={active} idle={idle} />;
  return <Donut active={active} idle={idle} size={size} />;
}
