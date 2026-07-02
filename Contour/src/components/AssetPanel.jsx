import ProtocolList from "./ProtocolList";
import TrendChart from "./TrendChart";
import CompositionRatio from "./CompositionRatio";
import AgentBrief from "./AgentBrief";
import { formatUsd, formatSignedUsd, formatPct } from "../lib/format";

export default function AssetPanel({ protocols, selectedId, onSelect, onBack, loading }) {
  const protocol = protocols.find((p) => p.id === selectedId) ?? protocols[0];

  return (
    <section id="asset-view" className="mx-auto max-w-6xl px-8 py-16">
      <button
        onClick={onBack}
        className="mb-8 flex items-center gap-2 font-mono text-[13px] text-paper-faint transition-colors hover:text-paper"
      >
        ← Back to dashboard
      </button>

      <div className="grid grid-cols-[280px_1fr] gap-8">
        <aside className="rounded-2xl border border-hairline bg-panel p-3">
          <div className="px-3 pb-2 pt-1 font-mono text-[11px] uppercase tracking-wider text-paper-faint">
            Protocols
          </div>
          <ProtocolList protocols={protocols} selectedId={protocol.id} onSelect={onSelect} />
        </aside>

        <div className="min-w-0 space-y-8">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <span
                className="flex h-12 w-12 items-center justify-center rounded-full font-mono text-lg font-semibold"
                style={{ backgroundColor: `${protocol.accent}22`, color: protocol.accent }}
              >
                {protocol.glyph}
              </span>
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-paper">{protocol.name}</h2>
                <div className="font-mono text-[13px] text-paper-faint">
                  {protocol.ticker} · {protocol.category}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="rounded-2xl border border-hairline bg-panel p-5">
              <div className="font-mono text-[11px] uppercase tracking-wider text-paper-faint">TVL</div>
              <div className="mt-2 font-mono text-2xl text-paper">{formatUsd(protocol.tvl)}</div>
              <div className={`mt-1 font-mono text-[12px] ${protocol.tvlDelta7d >= 0 ? "text-signal" : "text-danger"}`}>
                {formatPct(protocol.tvlDelta7d, { signed: true })} · 7d
              </div>
            </div>
            <div className="rounded-2xl border border-hairline bg-panel p-5">
              <div className="font-mono text-[11px] uppercase tracking-wider text-paper-faint">Net flow (7d)</div>
              <div className="mt-2 font-mono text-2xl text-paper">{formatSignedUsd(protocol.netFlow7d)}</div>
              <div className="mt-1 font-mono text-[12px] text-paper-faint">
                {protocol.netFlow7d >= 0 ? "inflow" : "outflow"}
              </div>
            </div>
            <div className="rounded-2xl border border-hairline bg-panel p-5">
              <div className="font-mono text-[11px] uppercase tracking-wider text-paper-faint">Active / Idle</div>
              <div className="mt-3">
                <CompositionRatio active={protocol.activeShare} idle={protocol.idleShare} variant="bar" />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-hairline bg-panel p-6">
            <TrendChart data={protocol.trend} accent={protocol.accent} />
          </div>

          <AgentBrief
            label={`${protocol.name} · Agent Brief`}
            badge="Generated via Mantle AI Agent Skills"
            loading={loading}
            sections={[
              { label: "What's happening", text: protocol.brief.whatsHappening },
              { label: "Why it matters", text: protocol.brief.whyItMatters },
              { label: "What to watch next", text: protocol.brief.whatToWatch },
            ]}
          />
        </div>
      </div>
    </section>
  );
}
