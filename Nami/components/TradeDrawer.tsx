"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import type { Trade } from "@/lib/types";
import { ASSET_CLASSES } from "@/lib/types";
import { fmtPnl } from "@/lib/format";
import { Field, inputClass } from "./ui";
import { useDataVersion, useToast } from "./Providers";

/** ISO UTC → value for <input type="datetime-local"> in the user's zone. */
function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

/** datetime-local value (local time) → ISO UTC. */
function fromLocalInput(v: string): string | null {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

interface FormState {
  symbol: string;
  asset_class: string;
  direction: "long" | "short";
  entry_price: string;
  exit_price: string;
  quantity: string;
  fees: string;
  risk_amount: string;
  entry_time: string;
  exit_time: string;
  strategy: string;
  setup: string;
  notes: string;
}

function initForm(trade: Trade | null): FormState {
  if (!trade) {
    return {
      symbol: "",
      asset_class: "crypto",
      direction: "long",
      entry_price: "",
      exit_price: "",
      quantity: "",
      fees: "0",
      risk_amount: "",
      entry_time: toLocalInput(new Date().toISOString()),
      exit_time: "",
      strategy: "",
      setup: "",
      notes: "",
    };
  }
  return {
    symbol: trade.symbol,
    asset_class: trade.asset_class,
    direction: trade.direction,
    entry_price: String(trade.entry_price),
    exit_price: trade.exit_price === null ? "" : String(trade.exit_price),
    quantity: String(trade.quantity),
    fees: String(trade.fees),
    risk_amount: trade.risk_amount === null ? "" : String(trade.risk_amount),
    entry_time: toLocalInput(trade.entry_time),
    exit_time: toLocalInput(trade.exit_time),
    strategy: trade.strategy ?? "",
    setup: trade.setup ?? "",
    notes: trade.notes ?? "",
  };
}

export function TradeDrawer({
  trade,
  focusExit,
  onClose,
}: {
  trade: Trade | null;
  focusExit: boolean;
  onClose: () => void;
}) {
  const [form, setForm] = useState<FormState>(() => initForm(trade));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const exitPriceRef = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const { bump } = useDataVersion();

  useEffect(() => {
    if (focusExit) exitPriceRef.current?.focus();
  }, [focusExit]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const set = (k: keyof FormState) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const livePnl = useMemo(() => {
    const entry = Number(form.entry_price);
    const exit = Number(form.exit_price);
    const qty = Number(form.quantity);
    const fees = Number(form.fees) || 0;
    if (!form.exit_price || !entry || !exit || !qty || entry <= 0 || exit <= 0 || qty <= 0) {
      return null;
    }
    const gross =
      form.direction === "long" ? (exit - entry) * qty : (entry - exit) * qty;
    return gross - fees;
  }, [form.entry_price, form.exit_price, form.quantity, form.fees, form.direction]);

  const submit = async () => {
    setSaving(true);
    setErrors({});
    const payload = {
      symbol: form.symbol,
      asset_class: form.asset_class,
      direction: form.direction,
      entry_price: form.entry_price === "" ? null : Number(form.entry_price),
      exit_price: form.exit_price === "" ? null : Number(form.exit_price),
      quantity: form.quantity === "" ? null : Number(form.quantity),
      fees: form.fees === "" ? 0 : Number(form.fees),
      risk_amount: form.risk_amount === "" ? null : Number(form.risk_amount),
      entry_time: fromLocalInput(form.entry_time),
      exit_time: fromLocalInput(form.exit_time),
      strategy: form.strategy || null,
      setup: form.setup || null,
      notes: form.notes || null,
    };
    try {
      const res = await fetch(trade ? `/api/trades/${trade.id}` : "/api/trades", {
        method: trade ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.status === 400) {
        const json = (await res.json()) as { errors: Record<string, string> };
        setErrors(json.errors);
        return;
      }
      if (!res.ok) throw new Error(`save failed (${res.status})`);
      toast("success", trade ? "Trade updated" : "Trade logged");
      bump();
      onClose();
    } catch (e) {
      toast("error", e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40" role="dialog" aria-modal="true" aria-label="Trade form">
      <button
        type="button"
        aria-label="Close drawer"
        onClick={onClose}
        className="absolute inset-0 cursor-pointer bg-black/60"
      />
      <div className="drawer-in absolute right-0 top-0 flex h-full w-full max-w-[480px] flex-col border-l border-line bg-surface">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-base font-semibold">{trade ? "Edit trade" : "Add trade"}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="cursor-pointer rounded-lg p-1.5 text-muted transition-colors duration-200 hover:bg-surface-2 hover:text-ink"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        <form
          className="flex-1 space-y-4 overflow-y-auto px-5 py-4"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          {errors._form && <p className="text-sm text-loss">{errors._form}</p>}

          <div className="grid grid-cols-2 gap-3">
            <Field label="Symbol" htmlFor="f-symbol" error={errors.symbol}>
              <input
                id="f-symbol"
                className={`${inputClass} font-mono uppercase`}
                value={form.symbol}
                onChange={(e) => set("symbol")(e.target.value.toUpperCase())}
                placeholder="BTCUSDT"
                autoFocus={!focusExit}
              />
            </Field>
            <Field label="Asset class" htmlFor="f-class" error={errors.asset_class}>
              <select
                id="f-class"
                className={`${inputClass} cursor-pointer`}
                value={form.asset_class}
                onChange={(e) => set("asset_class")(e.target.value)}
              >
                {ASSET_CLASSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field label="Direction" error={errors.direction}>
            <div className="grid grid-cols-2 gap-1 rounded-lg border border-line bg-surface-2 p-1">
              {(["long", "short"] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => set("direction")(d)}
                  aria-pressed={form.direction === d}
                  className={`cursor-pointer rounded-md py-1.5 text-sm font-semibold uppercase transition-colors duration-200 ${
                    form.direction === d
                      ? d === "long"
                        ? "bg-[rgba(27,146,255,0.2)] text-accent"
                        : "bg-[rgba(239,68,68,0.2)] text-loss"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Entry price" htmlFor="f-entry" error={errors.entry_price}>
              <input
                id="f-entry"
                type="number"
                step="any"
                min="0"
                className={`${inputClass} tnum font-mono`}
                value={form.entry_price}
                onChange={(e) => set("entry_price")(e.target.value)}
              />
            </Field>
            <Field label="Exit price (empty = open)" htmlFor="f-exit" error={errors.exit_price}>
              <input
                id="f-exit"
                ref={exitPriceRef}
                type="number"
                step="any"
                min="0"
                className={`${inputClass} tnum font-mono`}
                value={form.exit_price}
                onChange={(e) => set("exit_price")(e.target.value)}
              />
            </Field>
            <Field label="Quantity" htmlFor="f-qty" error={errors.quantity}>
              <input
                id="f-qty"
                type="number"
                step="any"
                min="0"
                className={`${inputClass} tnum font-mono`}
                value={form.quantity}
                onChange={(e) => set("quantity")(e.target.value)}
              />
            </Field>
            <Field label="Fees" htmlFor="f-fees" error={errors.fees}>
              <input
                id="f-fees"
                type="number"
                step="any"
                min="0"
                className={`${inputClass} tnum font-mono`}
                value={form.fees}
                onChange={(e) => set("fees")(e.target.value)}
              />
            </Field>
          </div>

          <Field label="Risk amount ($ at stop — enables R-multiple)" htmlFor="f-risk" error={errors.risk_amount}>
            <input
              id="f-risk"
              type="number"
              step="any"
              min="0"
              className={`${inputClass} tnum font-mono`}
              value={form.risk_amount}
              onChange={(e) => set("risk_amount")(e.target.value)}
              placeholder="optional"
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Entry time" htmlFor="f-etime" error={errors.entry_time}>
              <input
                id="f-etime"
                type="datetime-local"
                className={inputClass}
                value={form.entry_time}
                onChange={(e) => set("entry_time")(e.target.value)}
              />
            </Field>
            <Field label="Exit time" htmlFor="f-xtime" error={errors.exit_time}>
              <input
                id="f-xtime"
                type="datetime-local"
                className={inputClass}
                value={form.exit_time}
                onChange={(e) => set("exit_time")(e.target.value)}
              />
            </Field>
            <Field label="Strategy" htmlFor="f-strategy" error={errors.strategy}>
              <input
                id="f-strategy"
                className={inputClass}
                value={form.strategy}
                onChange={(e) => set("strategy")(e.target.value)}
                placeholder="Breakout"
              />
            </Field>
            <Field label="Setup" htmlFor="f-setup" error={errors.setup}>
              <input
                id="f-setup"
                className={inputClass}
                value={form.setup}
                onChange={(e) => set("setup")(e.target.value)}
                placeholder="optional"
              />
            </Field>
          </div>

          <Field label="Notes" htmlFor="f-notes" error={errors.notes}>
            <textarea
              id="f-notes"
              rows={4}
              className={inputClass}
              value={form.notes}
              onChange={(e) => set("notes")(e.target.value)}
              placeholder="What did you see? What was the plan?"
            />
          </Field>
        </form>

        <div className="border-t border-line px-5 py-4">
          <div className="mb-3 flex items-center justify-between text-sm">
            <span className="text-muted">Live PnL preview</span>
            {livePnl === null ? (
              <span className="text-muted">— open / incomplete</span>
            ) : (
              <span
                className={`tnum font-mono text-base font-semibold ${
                  livePnl > 0 ? "text-accent" : livePnl < 0 ? "text-loss" : "text-muted"
                }`}
              >
                {fmtPnl(livePnl)}
              </span>
            )}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 cursor-pointer rounded-lg border border-line py-2 text-sm font-medium text-muted transition-colors duration-200 hover:bg-surface-2 hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void submit()}
              className="flex-1 cursor-pointer rounded-lg bg-accent py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#3ba2ff] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving…" : trade ? "Save changes" : "Log trade"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
