import { Compass, Lock } from "lucide-react";
import { SurfaceCard } from "@/components/cards/SurfaceCard";
import { useZklaimPipeline } from "@/hooks/use-zklaim-pipeline";
import { navigateTo } from "@/lib/app-navigation";

export function ExplorerPage() {
  const { snapshot } = useZklaimPipeline();

  return (
    <SurfaceCard className="mx-auto max-w-3xl text-center">
      <div className="mx-auto grid size-14 place-items-center rounded-lg border border-line-700 bg-black/35 text-compute-400">
        <Compass size={24} />
      </div>
      <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Explorer</p>
      <h1 className="mt-3 text-3xl font-semibold text-white">Public attestation registry</h1>
      <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-muted">
        Verified certificates are read through the backend attestation endpoint, which attempts a Stellar contract read before using local state.
      </p>
      <div className="mx-auto mt-7 flex max-w-full items-center gap-2 rounded-full border border-line-700 bg-white/[0.03] px-3 py-1.5 font-mono text-xs text-muted">
        <Lock size={13} className="shrink-0" />
        <span className="min-w-0 truncate">
          {snapshot.attestationId ? `Latest: ${snapshot.attestationId}` : "No public attestation yet"}
        </span>
      </div>
      {snapshot.attestationId ? (
        <button
          type="button"
          onClick={() => navigateTo(`/app/attestation/${snapshot.attestationId}`)}
          className="mt-7 inline-flex h-10 items-center justify-center rounded-md border border-verify-400/35 bg-verify-400/10 px-4 text-sm text-white hover:border-verify-400"
        >
          Open certificate
        </button>
      ) : null}
    </SurfaceCard>
  );
}
