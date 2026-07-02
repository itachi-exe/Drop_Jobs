export default function AgentBrief({ label = "Agent Brief", timestamp, text, lines, conclusion, sections, badge, loading }) {
  return (
    <div className="rounded-2xl border border-hairline bg-panel p-6">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] uppercase tracking-wider text-paper-faint">
          {label}
          {timestamp && <span className="text-paper-faint"> · {timestamp}</span>}
        </span>
        {badge && (
          <span className="rounded-full border border-hairline-strong px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-signal">
            {badge}
          </span>
        )}
      </div>

      {loading ? (
        <div className="mt-4 space-y-2">
          <div className="skeleton h-4 w-full rounded" />
          <div className="skeleton h-4 w-11/12 rounded" />
          <div className="skeleton h-4 w-4/5 rounded" />
        </div>
      ) : (
        <>
          {text && <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-paper-dim">{text}</p>}

          {lines && (
            <div className="mt-4 space-y-1.5 font-mono text-[13px] text-paper-dim">
              {lines.map((line) => (
                <div key={line}>
                  <span className="text-signal">{line.slice(0, 1)}</span>
                  {line.slice(1)}
                </div>
              ))}
              {conclusion && <div className="mt-3 text-paper">{conclusion}</div>}
            </div>
          )}

          {sections && (
            <div className="mt-4 grid grid-cols-3 gap-6">
              {sections.map((section) => (
                <div key={section.label}>
                  <div className="font-mono text-[11px] uppercase tracking-wider text-signal">{section.label}</div>
                  <p className="mt-2 text-[14px] leading-relaxed text-paper-dim">{section.text}</p>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
