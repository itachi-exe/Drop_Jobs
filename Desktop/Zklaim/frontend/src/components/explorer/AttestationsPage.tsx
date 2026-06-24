import { Copy, ExternalLink, Filter, Search } from "lucide-react";
import { StatusBadge } from "@/components/status/StatusBadge";
import { navigateTo } from "@/lib/app-navigation";
import { useZklaimPipeline } from "@/hooks/use-zklaim-pipeline";

export function AttestationsPage() {
  const { snapshot } = useZklaimPipeline();
  const rows = snapshot.attestationId
    ? [
        {
          id: snapshot.attestationId,
          dataset: snapshot.datasetName ?? "Private dataset",
          model: snapshot.modelId ?? "ZKlaim model",
          proofStatus: snapshot.proofId ? "Verified" : "Pending",
          verificationState: snapshot.verified ? "Verified" : "Pending",
          txHash: snapshot.verifyTxHash ?? "Pending",
          timestamp: snapshot.timestamp ? new Date(snapshot.timestamp).toLocaleString() : "Pending"
        }
      ]
    : [];

  return (
    <div className="overflow-hidden rounded-lg border border-line-700 bg-ink-800">
      <div className="flex flex-col gap-3 border-b border-line-700 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Public Attestations</p>
          <h1 className="mt-1 text-xl font-semibold text-white">Verified training provenance</h1>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="flex h-10 items-center gap-2 rounded-md border border-line-700 bg-black/30 px-3 sm:w-72">
            <Search size={15} className="text-muted" />
            <input placeholder="Search attestation" className="w-full bg-transparent text-sm text-white outline-none placeholder:text-muted" />
          </div>
          <button className="inline-flex h-10 items-center gap-2 rounded-md border border-line-700 bg-white/[0.03] px-3 text-sm text-muted hover:text-white">
            <Filter size={15} /> Status
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1080px] border-collapse text-left text-sm">
          <thead className="bg-black/25 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
            <tr>
              {["Attestation ID", "Dataset", "Model", "Proof Status", "Verification State", "Transaction Hash", "Timestamp", ""].map((heading) => (
                <th key={heading} className="border-b border-line-700 px-4 py-3 font-medium">{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((attestation) => (
              <tr key={attestation.id} className="border-b border-line-700/70 last:border-0 hover:bg-white/[0.025]">
                <td className="max-w-56 truncate px-4 py-4 font-mono text-xs text-white">{attestation.id}</td>
                <td className="px-4 py-4 text-muted">{attestation.dataset}</td>
                <td className="px-4 py-4 text-white">{attestation.model}</td>
                <td className="px-4 py-4"><StatusBadge status={attestation.proofStatus} /></td>
                <td className="px-4 py-4"><StatusBadge status={attestation.verificationState} /></td>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-2">
                    <code className="max-w-56 truncate font-mono text-xs text-[#C7D2FE]">{attestation.txHash}</code>
                    <button onClick={() => void navigator.clipboard?.writeText(attestation.txHash)} className="grid size-7 place-items-center rounded-md text-muted hover:bg-white/[0.06] hover:text-white">
                      <Copy size={14} />
                    </button>
                  </div>
                </td>
                <td className="px-4 py-4 font-mono text-xs text-muted">{attestation.timestamp}</td>
                <td className="px-4 py-4 text-right">
                  <button
                    type="button"
                    onClick={() => navigateTo(`/app/attestation/${attestation.id}`)}
                    className="inline-flex h-8 items-center gap-2 rounded-md border border-line-700 bg-white/[0.03] px-2.5 text-xs text-white hover:border-action/40"
                  >
                    <ExternalLink size={13} /> Open
                  </button>
                </td>
              </tr>
            ))}
            {rows.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center text-sm text-muted">
                  No public attestation yet. Complete Dataset → Commit Root → Train Model → Generate Proof → Verify On Stellar.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t border-line-700 px-4 py-3 font-mono text-[11px] text-muted">
        <span>{rows.length} attestations</span>
        <span>backend + Stellar verifier</span>
      </div>
    </div>
  );
}
