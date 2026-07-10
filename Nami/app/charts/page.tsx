"use client";

import { Suspense, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { useTrades } from "@/lib/client";
import { tvSymbol } from "@/lib/tradingview";
import type { AssetClass } from "@/lib/types";
import { useDataVersion } from "@/components/Providers";
import { TradingViewChart } from "@/components/TradingViewChart";
import { Card, inputClass, Skeleton } from "@/components/ui";

function Charts() {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const { version } = useDataVersion();
  const { trades, loading } = useTrades("", version);
  const [query, setQuery] = useState("");

  // Traded symbols ranked by frequency, with their asset class for TV mapping.
  const traded = useMemo(() => {
    const map = new Map<string, { count: number; assetClass: AssetClass }>();
    for (const t of trades ?? []) {
      const cur = map.get(t.symbol);
      map.set(t.symbol, {
        count: (cur?.count ?? 0) + 1,
        assetClass: cur?.assetClass ?? t.asset_class,
      });
    }
    return [...map.entries()].sort((a, b) => b[1].count - a[1].count);
  }, [trades]);

  const symbol = (search.get("symbol") ?? traded[0]?.[0] ?? "BTCUSDT").toUpperCase();
  const assetClass = traded.find(([s]) => s === symbol)?.[1].assetClass;
  const ticker = tvSymbol(symbol, assetClass);

  const setSymbol = (s: string) => {
    const params = new URLSearchParams(search.toString());
    params.set("symbol", s.toUpperCase().trim());
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setSymbol(query);
      setQuery("");
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <div className="flex flex-wrap items-center gap-2">
          {loading ? (
            <Skeleton className="h-7 w-64" />
          ) : (
            traded.slice(0, 8).map(([s]) => (
              <button
                key={s}
                type="button"
                onClick={() => setSymbol(s)}
                aria-pressed={s === symbol}
                className={`cursor-pointer rounded-md px-2.5 py-1 font-mono text-xs font-medium transition-colors duration-200 ${
                  s === symbol
                    ? "bg-[rgba(27,146,255,0.12)] text-accent"
                    : "border border-line text-muted hover:bg-surface-2 hover:text-ink"
                }`}
              >
                {s}
              </button>
            ))
          )}
          <form onSubmit={onSubmit} className="ml-auto flex items-center gap-2">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted"
                aria-hidden
              />
              <input
                aria-label="Load any symbol"
                className={`${inputClass} w-40 pl-8 font-mono text-xs uppercase`}
                placeholder="Any symbol…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </form>
        </div>
      </Card>

      <Card
        title={`Live chart — ${symbol}`}
        action={<span className="tnum font-mono text-xs text-muted">{ticker}</span>}
        className="flex-1"
      >
        <div className="h-[62vh] min-h-[420px]">
          <TradingViewChart tvTicker={ticker} />
        </div>
        <p className="mt-2 text-[11px] text-muted">
          Live data by TradingView (loads from tradingview.com — the one online-only page in Nami).
        </p>
      </Card>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Charts />
    </Suspense>
  );
}
