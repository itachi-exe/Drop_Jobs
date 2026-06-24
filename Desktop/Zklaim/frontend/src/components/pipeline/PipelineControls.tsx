import { FileUp, Fingerprint, GraduationCap, ShieldCheck, Sparkles } from "lucide-react";
import { useRef } from "react";
import type { ReactNode } from "react";
import { useZklaimPipeline } from "@/hooks/use-zklaim-pipeline";
import { cn } from "@/lib/utils";

export function PipelineControls() {
  const inputRef = useRef<HTMLInputElement>(null);
  const { snapshot, busy, error, upload, commit, train, prove, verify } = useZklaimPipeline();

  return (
    <div className="rounded-lg border border-line-700 bg-black/30 p-4">
      <input
        ref={inputRef}
        type="file"
        accept=".csv,.json,application/json,text/csv"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void upload(file);
        }}
      />
      <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
        <ActionButton icon={<FileUp size={16} />} label="Dataset" detail={snapshot.datasetId ? "Uploaded" : "CSV / JSON"} onClick={() => inputRef.current?.click()} disabled={busy} />
        <ActionButton icon={<Fingerprint size={16} />} label="Commit Root" detail={snapshot.commitTxHash ? "Confirmed" : "Soroban"} onClick={() => void commit()} disabled={busy || !snapshot.datasetId} />
        <ActionButton icon={<GraduationCap size={16} />} label="Train Model" detail={snapshot.modelId ? "Artifact ready" : "Python"} onClick={() => void train()} disabled={busy || !snapshot.datasetId} />
        <ActionButton icon={<Sparkles size={16} />} label="Generate Proof" detail={snapshot.proofId ? "Receipt ready" : "RISC Zero"} onClick={() => void prove()} disabled={busy || !snapshot.datasetId || !snapshot.modelId} />
        <ActionButton icon={<ShieldCheck size={16} />} label="Verify On Stellar" detail={snapshot.verified ? "Verified" : "Testnet"} onClick={() => void verify()} disabled={busy || !snapshot.proofId} />
      </div>
      {error ? (
        <div className="mt-4 rounded-md border border-danger/30 bg-danger/10 px-3 py-2 font-mono text-xs text-[#FCA5A5]">
          {error}
        </div>
      ) : null}
    </div>
  );
}

function ActionButton({
  icon,
  label,
  detail,
  disabled,
  onClick
}: {
  icon: ReactNode;
  label: string;
  detail: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "spotlight-card flex min-h-24 flex-col items-start justify-between rounded-lg border border-line-700 bg-white/[0.025] p-4 text-left transition",
        "hover:-translate-y-0.5 hover:border-action/45 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0"
      )}
    >
      <span className="grid size-9 place-items-center rounded-md border border-line-700 bg-black/40 text-compute-400">
        {icon}
      </span>
      <span>
        <span className="block text-sm font-medium text-white">{label}</span>
        <span className="mt-1 block font-mono text-[11px] text-muted">{detail}</span>
      </span>
    </button>
  );
}

