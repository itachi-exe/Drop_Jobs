import { useEffect, useRef, useState } from "react";
import NavBar from "./components/NavBar";
import Hero from "./components/Hero";
import MetricCard from "./components/MetricCard";
import CompositionRatio from "./components/CompositionRatio";
import AgentBrief from "./components/AgentBrief";
import SignalCard from "./components/SignalCard";
import AssetPanel from "./components/AssetPanel";
import StatsRow from "./components/StatsRow";
import Footer from "./components/Footer";
import { ecosystem, protocols, signal, agentBriefs, statsRow } from "./mockData";
import { formatUsd, formatSignedUsd, formatPct } from "./lib/format";

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Ingest",
    text: "The agent pulls raw deposits, withdrawals, and position data straight from Mantle protocols.",
  },
  {
    step: "02",
    title: "Interpret",
    text: "Composability, flow direction, and behavioral shifts get scored against each protocol's own history.",
  },
  {
    step: "03",
    title: "Brief",
    text: "Findings are written up in plain English — what changed, why it matters, what to watch next.",
  },
];

export default function App() {
  const [view, setView] = useState("landing");
  const [selectedId, setSelectedId] = useState(signal.protocolId);
  const [loading, setLoading] = useState(true);
  const [assetLoading, setAssetLoading] = useState(false);
  const [pendingScroll, setPendingScroll] = useState(null);

  const sectionRefs = useRef({});

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 900);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (view !== "landing" || !pendingScroll) return;
    const target = sectionRefs.current[pendingScroll];
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    setPendingScroll(null);
  }, [view, pendingScroll, sectionRefs]);

  function openAsset(protocolId) {
    setSelectedId(protocolId);
    setAssetLoading(true);
    setView("asset");
    window.scrollTo({ top: 0 });
    setTimeout(() => setAssetLoading(false), 600);
  }

  function selectAsset(protocolId) {
    setSelectedId(protocolId);
    setAssetLoading(true);
    setTimeout(() => setAssetLoading(false), 400);
  }

  function backToDashboard() {
    setView("landing");
    setPendingScroll("ecosystem");
  }

  function navigate(target) {
    if (target === "top") {
      setView("landing");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (view === "asset") {
      setView("landing");
    }
    setPendingScroll(target);
  }

  return (
    <div id="top">
      <NavBar onNavigate={navigate} onOpenDashboard={() => openAsset(signal.protocolId)} />

      {view === "landing" && (
        <main>
          <Hero
            onOpenDashboard={() => navigate("ecosystem")}
            onHowItWorks={() => navigate("how-it-works")}
            brief={agentBriefs.heroPreview}
          />

          <section id="ecosystem" ref={(el) => (sectionRefs.current.ecosystem = el)} className="mx-auto max-w-6xl px-8 py-20">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-paper-faint">
                  Ecosystem Snapshot
                </span>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-paper">Mantle, right now</h2>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <MetricCard
                label="Total Mantle TVL"
                value={formatUsd(ecosystem.totalTVL)}
                delta={formatPct(ecosystem.tvlDelta7d, { signed: true }) + " · 7d"}
                deltaPositive={ecosystem.tvlDelta7d >= 0}
                onClick={() => openAsset(signal.protocolId)}
                loading={loading}
              />
              <MetricCard
                label="Composability Ratio"
                value={`${ecosystem.compositionRatio.active}% active`}
                onClick={() => openAsset(signal.protocolId)}
                loading={loading}
              >
                {!loading && (
                  <CompositionRatio active={ecosystem.compositionRatio.active} idle={ecosystem.compositionRatio.idle} />
                )}
              </MetricCard>
              <MetricCard
                label="Net Capital Flow (7d)"
                value={formatSignedUsd(ecosystem.netFlow7d.value)}
                delta={ecosystem.netFlow7d.direction === "in" ? "↗ inflow" : "↘ outflow"}
                deltaPositive={ecosystem.netFlow7d.direction === "in"}
                onClick={() => openAsset(signal.protocolId)}
                loading={loading}
              />
            </div>

            <div className="mt-4">
              <AgentBrief
                timestamp={agentBriefs.ecosystem.timestamp}
                text={agentBriefs.ecosystem.text}
                loading={loading}
              />
            </div>
          </section>

          <section className="mx-auto max-w-6xl px-8 pb-20">
            <SignalCard signal={signal} onView={() => openAsset(signal.protocolId)} loading={loading} />
          </section>

          <section
            id="how-it-works"
            ref={(el) => (sectionRefs.current["how-it-works"] = el)}
            className="border-t border-hairline"
          >
            <div className="mx-auto max-w-6xl px-8 py-20">
              <span className="font-mono text-[11px] uppercase tracking-wider text-paper-faint">How it works</span>
              <h2 className="mt-2 max-w-xl text-3xl font-semibold tracking-tight text-paper">
                From raw chain data to a written brief, automatically.
              </h2>

              <div className="mt-12 grid grid-cols-3 gap-8">
                {HOW_IT_WORKS_STEPS.map((item) => (
                  <div key={item.step}>
                    <div className="font-mono text-[13px] text-signal">{item.step}</div>
                    <h3 className="mt-3 text-lg font-semibold text-paper">{item.title}</h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-paper-dim">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <StatsRow stats={statsRow} />
        </main>
      )}

      {view === "asset" && (
        <main>
          <AssetPanel
            protocols={protocols}
            selectedId={selectedId}
            onSelect={selectAsset}
            onBack={backToDashboard}
            loading={assetLoading}
          />
        </main>
      )}

      <div ref={(el) => (sectionRefs.current.footer = el)}>
        <Footer />
      </div>
    </div>
  );
}
