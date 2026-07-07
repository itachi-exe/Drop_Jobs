"use client";

import { useState } from "react";
import { Plus, Sparkles } from "lucide-react";
import { useDataVersion, useDrawer, useToast } from "@/components/Providers";

function WaveGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-14 w-14" aria-hidden>
      <path
        d="M2 15c2.5-6 5-9 7.5-9 3.5 0 4 5.5 7 5.5 1.8 0 3.3-1.3 4.5-4-1 6.8-3.2 10-6.5 10-3.8 0-4.6-5-7.5-5-1.7 0-3.4.9-5 2.5Z"
        fill="url(#wave-empty)"
      />
      <defs>
        <linearGradient id="wave-empty" x1="2" y1="6" x2="21" y2="18">
          <stop stopColor="#1B92FF" />
          <stop offset="1" stopColor="#0D5CB3" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function EmptyState() {
  const drawer = useDrawer();
  const toast = useToast();
  const { bump } = useDataVersion();
  const [seeding, setSeeding] = useState(false);

  const loadDemo = async () => {
    setSeeding(true);
    try {
      const res = await fetch("/api/seed", { method: "POST" });
      if (!res.ok) throw new Error(`seed failed (${res.status})`);
      const json = (await res.json()) as { inserted: number };
      toast("success", `Loaded ${json.inserted} demo trades`);
      bump();
    } catch (e) {
      toast("error", e instanceof Error ? e.message : "Seeding failed");
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex max-w-md flex-col items-center gap-4 rounded-xl border border-line bg-surface px-8 py-12 text-center">
        <WaveGlyph />
        <div>
          <h2 className="text-lg font-semibold">No trades logged yet</h2>
          <p className="mt-1 text-sm text-muted">
            Log your first trade to start building your equity curve, or explore Nami with demo
            data.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={drawer.openNew}
            className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#3ba2ff]"
          >
            <Plus className="h-4 w-4" aria-hidden />
            Add your first trade
          </button>
          <button
            type="button"
            disabled={seeding}
            onClick={() => void loadDemo()}
            className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-line px-4 py-2 text-sm font-medium text-muted transition-colors duration-200 hover:bg-surface-2 hover:text-ink disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" aria-hidden />
            {seeding ? "Loading…" : "Load demo data"}
          </button>
        </div>
      </div>
    </div>
  );
}
