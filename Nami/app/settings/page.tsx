"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Download, Sparkles, Upload } from "lucide-react";
import type { AppSettings } from "@/lib/types";
import { Card, Field, inputClass } from "@/components/ui";
import { useDataVersion, useToast } from "@/components/Providers";

const CURRENCIES = ["USD", "EUR", "NGN", "USDT"];

function SettingsPage() {
  const toast = useToast();
  const { version, bump } = useDataVersion();

  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [tradeCount, setTradeCount] = useState<number | null>(null);

  const [replaceDemo, setReplaceDemo] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);
  const [importReport, setImportReport] = useState<{
    inserted: number;
    skipped: number;
    reasons: string[];
  } | null>(null);

  const [confirmWord, setConfirmWord] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((j: { settings: AppSettings }) => setSettings(j.settings))
      .catch(() => toast("error", "Failed to load settings"));
    fetch("/api/trades")
      .then((r) => r.json())
      .then((j: { trades: unknown[] }) => setTradeCount(j.trades.length))
      .catch(() => setTradeCount(null));
  }, [toast, version]);

  const saveSettings = async () => {
    if (!settings) return;
    setSaving(true);
    setErrors({});
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (res.status === 400) {
        setErrors(((await res.json()) as { errors: Record<string, string> }).errors);
        return;
      }
      if (!res.ok) throw new Error(`save failed (${res.status})`);
      toast("success", "Settings saved");
      bump();
    } catch (e) {
      toast("error", e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const seed = async () => {
    setSeeding(true);
    try {
      const res = await fetch("/api/seed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ replace: replaceDemo }),
      });
      const json = (await res.json()) as { inserted?: number; error?: string };
      if (!res.ok) {
        toast("error", json.error ?? "Seeding failed");
        return;
      }
      toast("success", `Loaded ${json.inserted} demo trades`);
      bump();
    } catch (e) {
      toast("error", e instanceof Error ? e.message : "Seeding failed");
    } finally {
      setSeeding(false);
    }
  };

  const importCsv = async (file: File) => {
    setImporting(true);
    setImportReport(null);
    try {
      const form = new FormData();
      form.set("file", file);
      const res = await fetch("/api/import", { method: "POST", body: form });
      if (!res.ok) throw new Error(`import failed (${res.status})`);
      const report = (await res.json()) as { inserted: number; skipped: number; reasons: string[] };
      setImportReport(report);
      toast("success", `Imported ${report.inserted}, skipped ${report.skipped}`);
      bump();
    } catch (e) {
      toast("error", e instanceof Error ? e.message : "Import failed");
    } finally {
      setImporting(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const deleteAll = async () => {
    setDeleting(true);
    try {
      const res = await fetch("/api/trades", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm: confirmWord }),
      });
      const json = (await res.json()) as { deleted?: number; error?: string };
      if (!res.ok) {
        toast("error", json.error ?? "Delete failed");
        return;
      }
      toast("success", `Deleted ${json.deleted} trades`);
      setConfirmWord("");
      bump();
    } catch (e) {
      toast("error", e instanceof Error ? e.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  const hasTrades = (tradeCount ?? 0) > 0;

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <Card title="Account">
        {!settings ? (
          <div className="skeleton h-40 w-full" />
        ) : (
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              void saveSettings();
            }}
          >
            <Field label="Account name" htmlFor="s-name" error={errors.account_name}>
              <input
                id="s-name"
                className={inputClass}
                value={settings.account_name}
                onChange={(e) => setSettings({ ...settings, account_name: e.target.value })}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Starting balance" htmlFor="s-balance" error={errors.starting_balance}>
                <input
                  id="s-balance"
                  type="number"
                  step="any"
                  min="0"
                  className={`${inputClass} tnum font-mono`}
                  value={settings.starting_balance}
                  onChange={(e) =>
                    setSettings({ ...settings, starting_balance: Number(e.target.value) })
                  }
                />
              </Field>
              <Field label="Base currency" htmlFor="s-currency" error={errors.base_currency}>
                <select
                  id="s-currency"
                  className={`${inputClass} cursor-pointer`}
                  value={settings.base_currency}
                  onChange={(e) => setSettings({ ...settings, base_currency: e.target.value })}
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer self-start rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#3ba2ff] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save settings"}
            </button>
          </form>
        )}
      </Card>

      <Card title="Data">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">Export trades</p>
              <p className="text-xs text-muted">Download every trade as CSV.</p>
            </div>
            <a
              href="/api/export"
              className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm text-muted transition-colors duration-200 hover:bg-surface-2 hover:text-ink"
            >
              <Download className="h-4 w-4" aria-hidden />
              Export CSV
            </a>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
            <div>
              <p className="text-sm font-medium">Import trades</p>
              <p className="text-xs text-muted">
                Same CSV format as the export. Duplicate ids are skipped.
              </p>
            </div>
            <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm text-muted transition-colors duration-200 hover:bg-surface-2 hover:text-ink">
              <Upload className="h-4 w-4" aria-hidden />
              {importing ? "Importing…" : "Import CSV"}
              <input
                ref={fileRef}
                type="file"
                accept=".csv,text/csv"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void importCsv(f);
                }}
              />
            </label>
          </div>
          {importReport && (
            <div className="rounded-lg border border-line bg-surface-2 p-3 text-xs">
              <p>
                Imported <strong className="text-accent">{importReport.inserted}</strong>, skipped{" "}
                <strong className="text-warn">{importReport.skipped}</strong>
              </p>
              {importReport.reasons.length > 0 && (
                <ul className="mt-1.5 max-h-32 list-inside list-disc overflow-y-auto text-muted">
                  {importReport.reasons.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
            <div>
              <p className="text-sm font-medium">Demo data</p>
              <p className="text-xs text-muted">
                {hasTrades
                  ? "Trades exist — tick replace to overwrite them."
                  : "Seed ~60 realistic trades across 90 days."}
              </p>
              <label className="mt-1.5 flex cursor-pointer items-center gap-2 text-xs text-muted">
                <input
                  type="checkbox"
                  checked={replaceDemo}
                  onChange={(e) => setReplaceDemo(e.target.checked)}
                  className="cursor-pointer accent-[#1B92FF]"
                />
                Replace existing trades
              </label>
            </div>
            <button
              type="button"
              disabled={seeding || (hasTrades && !replaceDemo)}
              title={hasTrades && !replaceDemo ? "Trades already exist — tick replace first" : undefined}
              onClick={() => void seed()}
              className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm text-muted transition-colors duration-200 hover:bg-surface-2 hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" aria-hidden />
              {seeding ? "Loading…" : "Load demo data"}
            </button>
          </div>
        </div>
      </Card>

      <Card title="Danger Zone" className="border-loss/40">
        <p className="text-sm text-muted">
          Delete <strong className="text-ink">all trades</strong> permanently. Type{" "}
          <code className="rounded bg-surface-2 px-1 font-mono text-loss">DELETE</code> to confirm.
        </p>
        <div className="mt-3 flex gap-2">
          <input
            aria-label="Type DELETE to confirm"
            className={`${inputClass} max-w-[160px] font-mono`}
            placeholder="DELETE"
            value={confirmWord}
            onChange={(e) => setConfirmWord(e.target.value)}
          />
          <button
            type="button"
            disabled={confirmWord !== "DELETE" || deleting}
            onClick={() => void deleteAll()}
            className="cursor-pointer rounded-lg bg-loss px-4 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#f87171] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {deleting ? "Deleting…" : "Delete all trades"}
          </button>
        </div>
      </Card>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <SettingsPage />
    </Suspense>
  );
}
