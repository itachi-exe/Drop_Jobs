"use client";

import { useEffect, useRef, useState } from "react";
import { WifiOff } from "lucide-react";

const EMBED_SRC =
  "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";

/**
 * TradingView Advanced Real-Time Chart embed (SPEC §7.10 amendment: the one
 * allowed third-party runtime dependency). Falls back gracefully offline.
 */
export function TradingViewChart({ tvTicker }: { tvTicker: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    setFailed(false);

    const widget = document.createElement("div");
    widget.className = "tradingview-widget-container__widget";
    widget.style.height = "100%";
    widget.style.width = "100%";

    const script = document.createElement("script");
    script.src = EMBED_SRC;
    script.async = true;
    script.onerror = () => setFailed(true);
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol: tvTicker,
      interval: "60",
      timezone: "Etc/UTC",
      theme: "dark",
      style: "1",
      locale: "en",
      backgroundColor: "rgba(20, 25, 37, 1)",
      gridColor: "rgba(35, 42, 58, 1)",
      hide_side_toolbar: false,
      allow_symbol_change: true,
      support_host: "https://www.tradingview.com",
    });

    container.replaceChildren(widget, script);
    return () => container.replaceChildren();
  }, [tvTicker]);

  if (failed) {
    return (
      <div className="flex h-full min-h-[420px] flex-col items-center justify-center gap-3 rounded-lg border border-line bg-surface-2/40 p-8 text-center">
        <WifiOff className="h-8 w-8 text-muted" aria-hidden />
        <p className="text-sm font-medium">TradingView is unreachable</p>
        <p className="max-w-sm text-xs text-muted">
          The live chart needs an internet connection to tradingview.com. Everything else in Nami
          keeps working offline.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="tradingview-widget-container h-full min-h-[420px] overflow-hidden rounded-lg"
    />
  );
}
