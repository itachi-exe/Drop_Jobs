import { useEffect, useRef, useState } from "react";
import { ChevronDown, Clipboard, Pause, Play, Terminal } from "lucide-react";
import { useZklaimPipeline } from "@/hooks/use-zklaim-pipeline";
import { cn } from "@/lib/utils";

type TerminalPanelProps = {
  className?: string;
};

export function TerminalPanel({ className }: TerminalPanelProps) {
  const { logs } = useZklaimPipeline();
  const [collapsed, setCollapsed] = useState(false);
  const [paused, setPaused] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!paused && viewportRef.current) {
      viewportRef.current.scrollTop = viewportRef.current.scrollHeight;
    }
  }, [paused]);

  return (
    <section className={cn("overflow-hidden rounded-lg border border-line-700 bg-[#02030A] shadow-2xl shadow-black/40", className)}>
      <div className="flex h-11 items-center justify-between border-b border-line-700 px-4">
        <div className="flex items-center gap-2 text-sm text-white">
          <Terminal size={15} className="text-compute-400" />
          Proof terminal
          <span className="rounded border border-line-700 px-2 py-0.5 font-mono text-[10px] text-muted">backend</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setPaused((value) => !value)}
            className="grid size-8 place-items-center rounded-md text-muted hover:bg-white/[0.05] hover:text-white"
            aria-label={paused ? "Resume logs" : "Pause logs"}
          >
            {paused ? <Play size={14} /> : <Pause size={14} />}
          </button>
          <button
            type="button"
            onClick={() => void navigator.clipboard?.writeText(logs.join("\n"))}
            className="grid size-8 place-items-center rounded-md text-muted hover:bg-white/[0.05] hover:text-white"
            aria-label="Copy logs"
          >
            <Clipboard size={14} />
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((value) => !value)}
            className="grid size-8 place-items-center rounded-md text-muted hover:bg-white/[0.05] hover:text-white"
            aria-label="Collapse logs"
          >
            <ChevronDown size={15} className={cn("transition", collapsed && "-rotate-90")} />
          </button>
        </div>
      </div>
      {!collapsed && (
        <div ref={viewportRef} className="max-h-56 overflow-y-auto px-4 py-3 font-mono text-xs leading-6 text-[#D7D7D7]">
          {logs.map((line) => (
            <p key={line} className="break-words">
              <span className="text-verify-400">$</span> {line}
            </p>
          ))}
          <p className="break-words">
            <span className="text-verify-400">$</span> waiting for backend stream<span className="ml-1 inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-verify-400" />
          </p>
        </div>
      )}
    </section>
  );
}
