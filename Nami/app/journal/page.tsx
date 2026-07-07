"use client";

import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, StickyNote, Trash2, X } from "lucide-react";
import type { ClosedTrade, Trade } from "@/lib/types";
import { durationMin, isClosed, pnl, rMultiple } from "@/lib/metrics";
import {
  fmtDateTime,
  fmtDuration,
  fmtNum,
  fmtPnl,
  fmtPrice,
} from "@/lib/format";
import { normalizeRange } from "@/lib/range";
import { useTrades } from "@/lib/client";
import { Card, DirectionChip, PnlText, Skeleton, inputClass } from "@/components/ui";
import { useDataVersion, useDrawer, useToast } from "@/components/Providers";

type SortKey = "date" | "symbol" | "pnl";

function OpenPositions({ trades }: { trades: Trade[] }) {
  const drawer = useDrawer();
  const open = trades.filter((t) => !isClosed(t));
  if (open.length === 0) return null;

  return (
    <Card title={`Open Positions (${open.length})`}>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        {open.map((t) => (
          <div
            key={t.id}
            className="flex flex-col gap-2 rounded-lg border border-line bg-surface-2 p-3"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-sm font-semibold">{t.symbol}</span>
              <DirectionChip direction={t.direction} />
            </div>
            <p className="tnum font-mono text-xs text-muted">
              {fmtNum(t.quantity, 4)} @ {fmtPrice(t.entry_price)}
            </p>
            <p className="text-xs text-muted">since {fmtDateTime(t.entry_time)}</p>
            <button
              type="button"
              onClick={() => drawer.openClose(t)}
              className="mt-1 cursor-pointer rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white transition-colors duration-200 hover:bg-[#3ba2ff]"
            >
              Close trade
            </button>
          </div>
        ))}
      </div>
    </Card>
  );
}

function Journal() {
  const search = useSearchParams();
  const router = useRouter();
  const range = normalizeRange(search.get("range"));
  const dateFilter = search.get("date");
  const { version, bump } = useDataVersion();
  const toast = useToast();
  const drawer = useDrawer();

  const [symbolQ, setSymbolQ] = useState("");
  const [directionQ, setDirectionQ] = useState("");
  const [strategyQ, setStrategyQ] = useState("");
  const [outcomeQ, setOutcomeQ] = useState("");
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "date", dir: -1 });
  const [visible, setVisible] = useState(50);

  const query = useMemo(() => {
    const p = new URLSearchParams({ range });
    if (symbolQ.trim()) p.set("symbol", symbolQ.trim());
    if (directionQ) p.set("direction", directionQ);
    if (strategyQ) p.set("strategy", strategyQ);
    if (outcomeQ) p.set("outcome", outcomeQ);
    if (dateFilter) p.set("date", dateFilter);
    return p.toString();
  }, [range, symbolQ, directionQ, strategyQ, outcomeQ, dateFilter]);

  const { trades, loading, error } = useTrades(query, version);
  const { trades: allTrades } = useTrades(`range=${range}`, version);

  const strategies = useMemo(() => {
    const s = new Set<string>();
    for (const t of allTrades ?? []) s.add(t.strategy ?? "Untagged");
    return [...s].sort();
  }, [allTrades]);

  const sorted = useMemo(() => {
    if (!trades) return null;
    const arr = [...trades];
    arr.sort((a, b) => {
      let cmp = 0;
      if (sort.key === "date") {
        cmp = (a.exit_time ?? a.entry_time).localeCompare(b.exit_time ?? b.entry_time);
      } else if (sort.key === "symbol") {
        cmp = a.symbol.localeCompare(b.symbol);
      } else {
        const pa = isClosed(a) ? pnl(a) : 0;
        const pb = isClosed(b) ? pnl(b) : 0;
        cmp = pa - pb;
      }
      return cmp * sort.dir;
    });
    return arr;
  }, [trades, sort]);

  const toggleSort = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === 1 ? -1 : 1 } : { key, dir: -1 }));

  const remove = async (t: Trade) => {
    if (!confirm(`Delete ${t.symbol} trade from ${fmtDateTime(t.entry_time)}? This cannot be undone.`)) {
      return;
    }
    try {
      const res = await fetch(`/api/trades/${t.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`delete failed (${res.status})`);
      toast("success", "Trade deleted");
      bump();
    } catch (e) {
      toast("error", e instanceof Error ? e.message : "Delete failed");
    }
  };

  const arrow = (key: SortKey) =>
    sort.key === key ? (sort.dir === -1 ? " ↓" : " ↑") : "";

  return (
    <div className="flex flex-col gap-4">
      {dateFilter && (
        <div className="flex items-center gap-2 rounded-lg border border-line bg-[rgba(27,146,255,0.12)] px-3 py-2 text-sm">
          <span>
            Showing trades for <strong className="font-mono">{dateFilter}</strong>
          </span>
          <button
            type="button"
            aria-label="Clear date filter"
            onClick={() => {
              const p = new URLSearchParams(search.toString());
              p.delete("date");
              router.replace(`/journal${p.size ? `?${p}` : ""}`);
            }}
            className="cursor-pointer rounded p-0.5 text-muted transition-colors duration-200 hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
      )}

      {allTrades && <OpenPositions trades={allTrades} />}

      <Card title="Trade Log">
        <div className="mb-4 grid grid-cols-2 gap-2 md:grid-cols-4">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden
            />
            <input
              aria-label="Filter by symbol"
              className={`${inputClass} pl-8 font-mono uppercase`}
              placeholder="Symbol"
              value={symbolQ}
              onChange={(e) => setSymbolQ(e.target.value.toUpperCase())}
            />
          </div>
          <select
            aria-label="Filter by direction"
            className={`${inputClass} cursor-pointer`}
            value={directionQ}
            onChange={(e) => setDirectionQ(e.target.value)}
          >
            <option value="">All directions</option>
            <option value="long">Long</option>
            <option value="short">Short</option>
          </select>
          <select
            aria-label="Filter by strategy"
            className={`${inputClass} cursor-pointer`}
            value={strategyQ}
            onChange={(e) => setStrategyQ(e.target.value)}
          >
            <option value="">All strategies</option>
            {strategies.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by outcome"
            className={`${inputClass} cursor-pointer`}
            value={outcomeQ}
            onChange={(e) => setOutcomeQ(e.target.value)}
          >
            <option value="">All outcomes</option>
            <option value="win">Wins</option>
            <option value="loss">Losses</option>
            <option value="breakeven">Breakeven</option>
            <option value="open">Open</option>
          </select>
        </div>

        {error && <p className="py-6 text-center text-sm text-loss">Failed to load: {error}</p>}
        {loading || !sorted ? (
          <Skeleton className="h-64 w-full" />
        ) : sorted.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted">
            No trades match these filters.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-[11px] uppercase tracking-wider text-muted">
                  <th className="pb-2 pr-3 font-medium">
                    <button type="button" onClick={() => toggleSort("date")} className="cursor-pointer uppercase hover:text-ink">
                      Date{arrow("date")}
                    </button>
                  </th>
                  <th className="pb-2 pr-3 font-medium">
                    <button type="button" onClick={() => toggleSort("symbol")} className="cursor-pointer uppercase hover:text-ink">
                      Symbol{arrow("symbol")}
                    </button>
                  </th>
                  <th className="pb-2 pr-3 font-medium">Side</th>
                  <th className="pb-2 pr-3 text-right font-medium">Entry</th>
                  <th className="pb-2 pr-3 text-right font-medium">Exit</th>
                  <th className="pb-2 pr-3 text-right font-medium">Qty</th>
                  <th className="pb-2 pr-3 text-right font-medium">Fees</th>
                  <th className="pb-2 pr-3 text-right font-medium">
                    <button type="button" onClick={() => toggleSort("pnl")} className="cursor-pointer uppercase hover:text-ink">
                      PnL{arrow("pnl")}
                    </button>
                  </th>
                  <th className="pb-2 pr-3 text-right font-medium">R</th>
                  <th className="pb-2 pr-3 text-right font-medium">Duration</th>
                  <th className="pb-2 pr-3 font-medium">Strategy</th>
                  <th className="pb-2 font-medium" aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {sorted.slice(0, visible).map((t) => {
                  const closedTrade = isClosed(t) ? (t as ClosedTrade) : null;
                  const p = closedTrade ? pnl(closedTrade) : null;
                  const r = closedTrade ? rMultiple(closedTrade) : null;
                  return (
                    <tr
                      key={t.id}
                      onClick={() => drawer.openEdit(t)}
                      className="cursor-pointer border-b border-line/60 transition-colors duration-200 last:border-0 hover:bg-surface-2"
                    >
                      <td className="py-2.5 pr-3 text-muted">
                        {fmtDateTime(t.exit_time ?? t.entry_time)}
                      </td>
                      <td className="py-2.5 pr-3 font-mono font-medium">{t.symbol}</td>
                      <td className="py-2.5 pr-3">
                        <DirectionChip direction={t.direction} />
                      </td>
                      <td className="tnum py-2.5 pr-3 text-right font-mono">{fmtPrice(t.entry_price)}</td>
                      <td className="tnum py-2.5 pr-3 text-right font-mono">
                        {t.exit_price === null ? (
                          <span className="rounded bg-[rgba(245,158,11,0.15)] px-1.5 py-0.5 text-[11px] font-semibold uppercase text-warn">
                            Open
                          </span>
                        ) : (
                          fmtPrice(t.exit_price)
                        )}
                      </td>
                      <td className="tnum py-2.5 pr-3 text-right font-mono">{fmtNum(t.quantity, 4)}</td>
                      <td className="tnum py-2.5 pr-3 text-right font-mono text-muted">{fmtNum(t.fees)}</td>
                      <td className="py-2.5 pr-3 text-right font-semibold">
                        {p === null ? (
                          <span className="text-muted">—</span>
                        ) : (
                          <PnlText value={p}>{fmtPnl(p)}</PnlText>
                        )}
                      </td>
                      <td className="tnum py-2.5 pr-3 text-right font-mono text-muted">
                        {r === null ? "—" : `${fmtNum(r, 2)}R`}
                      </td>
                      <td className="tnum py-2.5 pr-3 text-right font-mono text-muted">
                        {closedTrade ? fmtDuration(durationMin(closedTrade)) : "—"}
                      </td>
                      <td className="py-2.5 pr-3">
                        <span className="flex items-center gap-1.5 text-muted">
                          {t.strategy ?? "—"}
                          {t.notes && <StickyNote className="h-3.5 w-3.5" aria-label="Has notes" />}
                        </span>
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          aria-label={`Delete ${t.symbol} trade`}
                          onClick={(e) => {
                            e.stopPropagation();
                            void remove(t);
                          }}
                          className="cursor-pointer rounded-lg p-1.5 text-muted transition-colors duration-200 hover:bg-[rgba(239,68,68,0.12)] hover:text-loss"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {sorted.length > visible && (
              <div className="pt-3 text-center">
                <button
                  type="button"
                  onClick={() => setVisible((v) => v + 50)}
                  className="cursor-pointer rounded-lg border border-line px-4 py-1.5 text-sm text-muted transition-colors duration-200 hover:bg-surface-2 hover:text-ink"
                >
                  Show more ({sorted.length - visible} remaining)
                </button>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Journal />
    </Suspense>
  );
}
