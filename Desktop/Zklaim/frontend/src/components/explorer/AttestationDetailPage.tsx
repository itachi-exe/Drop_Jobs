import { BadgeCheck, Copy, ExternalLink } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { SurfaceCard } from "@/components/cards/SurfaceCard";
import { StatusBadge } from "@/components/status/StatusBadge";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import { stellarExpertTxUrl, type AttestationResponse } from "@/lib/backend-api";
import { useZklaimPipeline } from "@/hooks/use-zklaim-pipeline";

type AttestationDetailPageProps = {
  id: string;
};

export function AttestationDetailPage({ id }: AttestationDetailPageProps) {
  const { snapshot, loadAttestation } = useZklaimPipeline();
  const [remote, setRemote] = useState<AttestationResponse | null>(null);

  useEffect(() => {
    void loadAttestation(id).then(setRemote);
  }, [id, loadAttestation]);

  const certificate = useMemo(
    () => ({
      model: remote?.modelId ?? snapshot.modelId ?? "Pending model",
      accuracy: formatAccuracy(remote?.accuracy ?? snapshot.accuracy),
      root: remote?.root ?? snapshot.merkleRoot ?? "Pending Merkle root",
      proofId: remote?.proofId ?? snapshot.proofId ?? id,
      txHash: remote?.verificationTransaction ?? snapshot.verifyTxHash ?? "Pending transaction",
      timestamp: remote?.timestamp ?? snapshot.timestamp ?? "Pending timestamp",
      state: remote?.verificationState === "verified" || snapshot.verified ? "Verified" : remote?.verificationState === "failed" ? "Failed" : "Pending"
    }),
    [id, remote, snapshot]
  );

  return (
    <div className="space-y-6">
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="light-sweep rounded-lg border border-verify-400/35 bg-ink-800 p-8 text-center shadow-[0_0_60px_rgba(74,222,128,0.14)]"
      >
        <div className="mx-auto grid size-16 place-items-center rounded-full border border-verify-400/40 bg-verify-400/10 text-verify-400 shadow-[0_0_36px_rgba(74,222,128,0.24)]">
          <BadgeCheck size={30} />
        </div>
        <p className="mt-6 font-mono text-xs uppercase tracking-[0.22em] text-verify-400">Verified</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white md:text-6xl">VERIFIED ✓</h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-muted">
          Stellar-anchored proof that model training occurred against the committed dataset root without revealing the dataset.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <button onClick={() => copy(certificate.proofId)} className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-line-700 bg-white/[0.03] px-4 text-sm text-white hover:border-action/40">
            <Copy size={15} /> Copy Proof
          </button>
          <button onClick={() => copy(certificate.root)} className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-line-700 bg-white/[0.03] px-4 text-sm text-white hover:border-action/40">
            <Copy size={15} /> Copy Root
          </button>
          <a href={certificate.txHash.startsWith("Pending") ? "#" : stellarExpertTxUrl(certificate.txHash)} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-verify-400/35 bg-verify-400/10 px-4 text-sm text-white hover:border-verify-400">
            <ExternalLink size={15} /> View On Stellar Expert
          </a>
        </div>
      </motion.section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <CertificateField label="Model Name" value={certificate.model} />
        <CertificateField label="Accuracy" value={certificate.accuracy} />
        <CertificateField label="Timestamp" value={formatTimestamp(certificate.timestamp)} />
        <CertificateField label="Merkle Root" value={certificate.root} wide />
        <CertificateField label="Proof ID" value={certificate.proofId} wide />
        <CertificateField label="Verification Transaction" value={certificate.txHash} wide />
        <SurfaceCard>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Verification State</p>
          <div className="mt-4"><StatusBadge status={certificate.state} /></div>
        </SurfaceCard>
      </div>
      <TerminalPanel />
    </div>
  );
}

function CertificateField({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return (
    <SurfaceCard className={wide ? "lg:col-span-3" : undefined}>
      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">{label}</p>
      <div className="mt-3 flex items-center gap-2">
        <code className="min-w-0 flex-1 truncate font-mono text-sm text-white">{value}</code>
        <button onClick={() => copy(value)} className="grid size-8 place-items-center rounded-md text-muted hover:bg-white/[0.06] hover:text-white">
          <Copy size={14} />
        </button>
      </div>
    </SurfaceCard>
  );
}

function copy(value: string) {
  void navigator.clipboard?.writeText(value);
}

function formatAccuracy(value?: number) {
  if (typeof value !== "number") return "Pending accuracy";
  return `${(value * 100).toFixed(2)}%`;
}

function formatTimestamp(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}
