export default function SignalCard({ signal, onView, loading }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-signal/30 bg-panel p-8">
      <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-signal/10 blur-3xl" />

      <div className="relative flex items-center justify-between">
        <span className="font-mono text-[11px] uppercase tracking-wider text-signal">The Signal</span>
        <span className="rounded-full bg-signal-dim px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-signal">
          Why this matters
        </span>
      </div>

      {loading ? (
        <div className="relative mt-5 space-y-3">
          <div className="skeleton h-12 w-64 rounded-md" />
          <div className="skeleton h-4 w-full max-w-xl rounded" />
        </div>
      ) : (
        <div className="relative mt-5">
          <div className="font-mono text-[11px] uppercase tracking-wider text-paper-faint">{signal.label}</div>
          <div className="mt-2 flex items-baseline gap-3">
            <span className="font-mono text-5xl font-medium tracking-tight text-paper">{signal.value}</span>
            <span className="font-mono text-lg text-signal">{signal.delta}</span>
            <span className="font-mono text-[13px] text-paper-faint">{signal.deltaLabel}</span>
          </div>
          <p className="mt-4 max-w-2xl text-[16px] italic leading-relaxed text-paper-dim">{signal.interpretation}</p>

          <button
            onClick={onView}
            className="mt-6 rounded-full border border-hairline-strong px-4 py-2 font-mono text-[13px] text-paper transition-colors hover:border-signal hover:text-signal"
          >
            View {signal.protocolId.toUpperCase()} →
          </button>
        </div>
      )}
    </div>
  );
}
