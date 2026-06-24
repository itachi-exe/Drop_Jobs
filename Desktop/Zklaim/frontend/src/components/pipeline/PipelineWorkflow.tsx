import { Check, Database, Fingerprint, Lock, ShieldCheck, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { StatusBadge } from "@/components/status/StatusBadge";
import { useZklaimPipeline } from "@/hooks/use-zklaim-pipeline";
import { cn } from "@/lib/utils";

const icons = [Database, Fingerprint, Sparkles, ShieldCheck, Lock];

const statusFrame: Record<string, string> = {
  Idle: "border-line-700",
  Processing: "border-amber-400/35 shadow-[0_0_26px_rgba(245,158,11,0.12)]",
  Proving: "border-compute-400/45 shadow-[0_0_30px_rgba(94,106,210,0.24)]",
  Verified: "border-verify-400/40 shadow-[0_0_30px_rgba(74,222,128,0.18)]",
  Failed: "border-danger/40"
};

export function PipelineWorkflow() {
  const { stages } = useZklaimPipeline();

  return (
    <div className="mx-auto max-w-6xl">
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
        {stages.map((stage, index) => {
          const Icon = icons[index];
          const complete = stage.status === "Verified";
          return (
            <div key={stage.id} className="relative min-w-0">
              <motion.article
                whileHover={{ y: -3 }}
                className={cn(
                  "light-sweep flex min-h-[268px] min-w-0 flex-col rounded-lg border bg-ink-800 p-5",
                  "transition hover:border-action/45",
                  statusFrame[stage.status]
                )}
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-md border border-line-700 bg-black/35 text-white">
                    {complete ? <Check size={18} className="text-verify-400" /> : <Icon size={18} />}
                  </span>
                  <StatusBadge status={stage.status} />
                </div>
                <p className="mt-5 font-mono text-[11px] text-muted">0{index + 1}</p>
                <h2 className="mt-2 text-base font-semibold text-white">{stage.label}</h2>
                <p className="mt-3 min-h-12 break-words text-sm leading-6 text-muted">{stage.description}</p>
                <div className="mt-auto space-y-3">
                  <div>
                    <div className="mb-2 flex items-center justify-between font-mono text-[11px] text-muted">
                      <span>{stage.status}</span>
                      <span>{stage.progress}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                      <div className={cn("h-full rounded-full", stage.status === "Processing" && "bg-amber-400", stage.status === "Proving" && "bg-compute-500", stage.status === "Verified" && "bg-verify-400", stage.status === "Idle" && "bg-muted")} style={{ width: `${stage.progress}%` }} />
                    </div>
                  </div>
                  <div className="rounded-md border border-line-700 bg-black/30 p-3">
                    <p className="truncate font-mono text-xs text-[#C7D2FE]">{stage.hashPreview}</p>
                    <p className="mt-1 truncate font-mono text-[11px] text-muted">{stage.metadata}</p>
                  </div>
                </div>
              </motion.article>
              {index < stages.length - 1 && (
                <div className="pointer-events-none my-3 h-px data-flow-line xl:absolute xl:-right-4 xl:top-1/2 xl:my-0 xl:w-4" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
