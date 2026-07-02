export default function StatsRow({ stats }) {
  return (
    <section className="border-y border-hairline">
      <div className="mx-auto grid max-w-6xl grid-cols-3 divide-x divide-hairline px-8">
        {stats.map((stat) => (
          <div key={stat.label} className="px-8 py-14 text-center first:pl-0 last:pr-0">
            <div className="font-mono text-5xl font-medium tracking-tight text-paper">
              {stat.prefix}
              {stat.value}
            </div>
            <div className="mt-3 text-[14px] text-paper-faint">{stat.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
