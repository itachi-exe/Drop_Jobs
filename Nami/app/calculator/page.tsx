"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { fmtMoney, fmtNum, fmtPrice } from "@/lib/format";
import { Card, Field, inputClass } from "@/components/ui";

interface CalcInput {
  balance: string;
  riskPct: string;
  entry: string;
  stop: string;
}

export default function Page() {
  const [values, setValues] = useState<CalcInput>({
    balance: "",
    riskPct: "1",
    entry: "",
    stop: "",
  });
  const [currency, setCurrency] = useState("USD");

  // Prefill account balance from settings (starting balance).
  useEffect(() => {
    fetch("/api/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((json: { settings?: { starting_balance: number; base_currency: string } } | null) => {
        if (!json?.settings) return;
        setValues((v) =>
          v.balance === "" ? { ...v, balance: String(json.settings!.starting_balance) } : v,
        );
        setCurrency(json.settings.base_currency);
      })
      .catch(() => {});
  }, []);

  const set = (key: keyof CalcInput) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setValues((v) => ({ ...v, [key]: e.target.value }));

  const calc = useMemo(() => {
    const balance = Number(values.balance);
    const riskPct = Number(values.riskPct);
    const entry = Number(values.entry);
    const stop = Number(values.stop);
    if (
      !Number.isFinite(balance) || balance <= 0 ||
      !Number.isFinite(riskPct) || riskPct <= 0 ||
      !Number.isFinite(entry) || entry <= 0 ||
      !Number.isFinite(stop) || stop <= 0 ||
      entry === stop
    ) {
      return null;
    }
    const direction: "long" | "short" = entry > stop ? "long" : "short";
    const riskAmount = balance * (riskPct / 100);
    const perUnit = Math.abs(entry - stop);
    const quantity = riskAmount / perUnit;
    const positionValue = quantity * entry;
    const target = (r: number) =>
      direction === "long" ? entry + r * perUnit : entry - r * perUnit;
    return { direction, riskAmount, perUnit, quantity, positionValue, target };
  }, [values]);

  return (
    <div className="mx-auto grid max-w-4xl grid-cols-1 gap-4 md:grid-cols-2">
      <Card title="Position Size Calculator">
        <div className="flex flex-col gap-3">
          <Field label={`Account balance (${currency})`} htmlFor="calc-balance">
            <input
              id="calc-balance"
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              className={inputClass}
              value={values.balance}
              onChange={set("balance")}
            />
          </Field>
          <Field label="Risk per trade (%)" htmlFor="calc-risk">
            <input
              id="calc-risk"
              type="number"
              min="0"
              step="0.1"
              inputMode="decimal"
              className={inputClass}
              value={values.riskPct}
              onChange={set("riskPct")}
            />
          </Field>
          <Field label="Entry price" htmlFor="calc-entry">
            <input
              id="calc-entry"
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              className={inputClass}
              value={values.entry}
              onChange={set("entry")}
              placeholder="e.g. 65000"
            />
          </Field>
          <Field label="Stop-loss price" htmlFor="calc-stop">
            <input
              id="calc-stop"
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              className={inputClass}
              value={values.stop}
              onChange={set("stop")}
              placeholder="e.g. 64200"
            />
          </Field>
          <p className="text-xs text-muted">
            Direction is inferred: stop below entry = long, stop above entry = short.
          </p>
        </div>
      </Card>

      <Card title="Result">
        {!calc ? (
          <p className="py-10 text-center text-sm text-muted">
            Fill in balance, risk %, entry and stop to size the position.
          </p>
        ) : (
          <div className="flex flex-col gap-1">
            <div className="mb-2 flex items-center gap-2">
              {calc.direction === "long" ? (
                <span className="flex items-center gap-1 rounded-md bg-[rgba(27,146,255,0.12)] px-2 py-0.5 text-xs font-semibold uppercase text-accent">
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden /> Long
                </span>
              ) : (
                <span className="flex items-center gap-1 rounded-md bg-[rgba(239,68,68,0.12)] px-2 py-0.5 text-xs font-semibold uppercase text-loss">
                  <ArrowDownRight className="h-3.5 w-3.5" aria-hidden /> Short
                </span>
              )}
            </div>
            <dl className="divide-y divide-line/60">
              {(
                [
                  ["Risk amount (1R)", fmtMoney(calc.riskAmount, currency)],
                  ["Risk per unit", fmtPrice(calc.perUnit)],
                  ["Position size (qty)", fmtNum(calc.quantity, 6)],
                  ["Position value", fmtMoney(calc.positionValue, currency)],
                ] as const
              ).map(([label, value]) => (
                <div key={label} className="flex items-center justify-between py-2.5 text-sm">
                  <dt className="text-muted">{label}</dt>
                  <dd className="tnum font-mono font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mb-1 mt-4 text-[11px] font-semibold uppercase tracking-wider text-muted">
              Take-profit targets
            </p>
            <dl className="divide-y divide-line/60">
              {[1, 2, 3].map((r) => (
                <div key={r} className="flex items-center justify-between py-2.5 text-sm">
                  <dt className="text-muted">{r}R</dt>
                  <dd className="tnum font-mono font-medium text-accent">
                    {fmtPrice(calc.target(r))}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </Card>
    </div>
  );
}
