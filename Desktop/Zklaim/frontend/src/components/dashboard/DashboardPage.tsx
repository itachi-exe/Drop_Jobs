import { MetricCard } from "@/components/dashboard/MetricCard";
import { SurfaceCard } from "@/components/cards/SurfaceCard";
import { PipelineWorkflow } from "@/components/pipeline/PipelineWorkflow";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import { useZklaimPipeline } from "@/hooks/use-zklaim-pipeline";

export function DashboardPage() {
  const { snapshot, logs } = useZklaimPipeline();
  const secondaryCards = [
    {
      label: "Latest Transaction",
      value: snapshot.verifyTxHash ?? snapshot.commitTxHash ?? "Waiting for Stellar tx",
      detail: snapshot.verified ? "Verified" : "Pending"
    },
    {
      label: "Proof Engine",
      value: "RISC Zero zkVM",
      detail: snapshot.proofId ?? "Receipt pending"
    },
    {
      label: "Merkle Root",
      value: snapshot.merkleRoot ?? "No dataset committed",
      detail: snapshot.leafCount ? `${snapshot.leafCount} leaves` : "Dataset stage"
    },
    {
      label: "Network Status",
      value: "Stellar Testnet",
      detail: "Freighter + Soroban"
    },
    {
      label: "Public Attestation",
      value: snapshot.attestationId ?? "Not issued",
      detail: snapshot.verified ? "Certificate ready" : "Verify proof first"
    }
  ];

  return (
    <div className="space-y-6">
      <section>
        <div className="mb-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-verify-500">Active Proof</p>
          <h2 className="mt-1 text-2xl font-semibold text-white">Dataset to public attestation</h2>
        </div>
        <PipelineWorkflow />
      </section>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {secondaryCards.map((card) => (
          <MetricCard key={card.label} label={card.label} value={card.value} detail={card.detail} />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <SurfaceCard>
          <h2 className="text-lg font-semibold text-white">Recent Activity</h2>
          <div className="mt-5 space-y-4">
            {logs.slice(-5).map((item, index) => (
              <div key={`${item}-${index}`} className="flex gap-3">
                <span className="mt-1 size-2 shrink-0 rounded-full bg-action shadow-[0_0_18px_rgba(94,106,210,0.8)]" />
                <div className="min-w-0">
                  <p className="break-words text-sm text-white">{item}</p>
                  <p className="mt-1 font-mono text-[11px] text-muted">{index + 2}m ago</p>
                </div>
              </div>
            ))}
          </div>
        </SurfaceCard>
        <SurfaceCard className="lg:col-span-2">
          <h2 className="text-lg font-semibold text-white">System Logs</h2>
          <div className="mt-5 space-y-2 font-mono text-xs text-muted">
            {logs.slice(-6).map((line) => (
              <p key={line} className="break-words">{line}</p>
            ))}
          </div>
        </SurfaceCard>
      </div>
      <TerminalPanel />
    </div>
  );
}
