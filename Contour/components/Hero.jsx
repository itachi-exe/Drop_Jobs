import AgentBrief from "./AgentBrief";

export default function Hero({ onOpenDashboard, onHowItWorks, onOpenChat, brief }) {
  return (
    <section className="relative overflow-hidden">
      <img
        src="/hero-bg.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-35 grayscale"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-ink from-15% via-ink/85 to-ink" />
      <div className="bg-noise absolute inset-0" />

      <div className="relative mx-auto grid max-w-6xl grid-cols-[1.1fr_0.9fr] items-center gap-16 px-8 pb-28 pt-24">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-hairline-strong px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-paper-dim">
            Track 2 · Mantle Research Challenge
          </span>

          <h1 className="text-balance mt-7 text-[64px] font-semibold leading-[1.03] tracking-[-0.03em] text-paper">
            Read the chain.
            <br />
            Not just the charts.
          </h1>

          <p className="text-balance mt-6 max-w-lg text-[18px] leading-relaxed text-paper-dim">
            The onchain research agent for Mantle. Raw chain data into interpreted signal —
            in 60 seconds, not 6 hours.
          </p>

          <div className="mt-9 flex items-center gap-4">
            <button
              onClick={onOpenDashboard}
              className="rounded-full bg-paper px-6 py-3 text-[14px] font-medium text-ink transition-opacity hover:opacity-85"
            >
              Open Dashboard
            </button>
            <button
              onClick={onHowItWorks}
              className="rounded-full border border-hairline-strong px-6 py-3 text-[14px] font-medium text-paper transition-colors hover:border-paper"
            >
              How it works
            </button>
          </div>
        </div>

        <button onClick={onOpenChat} className="group text-left transition-transform hover:-translate-y-0.5">
          <AgentBrief
            label={brief.label}
            timestamp={brief.timestamp}
            lines={brief.lines}
            conclusion={brief.conclusion}
            conclusionStatus={brief.conclusionStatus}
            loading={brief.loading}
            caption="Click to ask the agent your own question →"
          />
        </button>
      </div>
    </section>
  );
}
