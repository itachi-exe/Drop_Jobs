import type { AssetClass, Direction, TradeInput } from "./types";
import { ASSET_CLASSES, DIRECTIONS } from "./types";

export type ValidationResult =
  | { ok: true; value: TradeInput }
  | { ok: false; errors: Record<string, string> };

function isValidIso(s: unknown): s is string {
  return typeof s === "string" && s.length > 0 && !Number.isNaN(new Date(s).getTime());
}

function asNumber(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v))) return Number(v);
  return null;
}

function asOptionalNumber(v: unknown): { value: number | null; bad: boolean } {
  if (v === null || v === undefined || v === "") return { value: null, bad: false };
  const n = asNumber(v);
  return n === null ? { value: null, bad: true } : { value: n, bad: false };
}

function asOptionalString(v: unknown): string | null {
  if (v === null || v === undefined) return null;
  const s = String(v).trim();
  return s === "" ? null : s;
}

export function validateTradeInput(input: unknown): ValidationResult {
  const errors: Record<string, string> = {};
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { ok: false, errors: { _form: "Invalid payload" } };
  }
  const o = input as Record<string, unknown>;

  const symbol = typeof o.symbol === "string" ? o.symbol.trim().toUpperCase() : "";
  if (!symbol) errors.symbol = "Symbol is required";

  const asset_class = String(o.asset_class ?? "");
  if (!ASSET_CLASSES.includes(asset_class as AssetClass)) {
    errors.asset_class = "Invalid asset class";
  }

  const direction = String(o.direction ?? "");
  if (!DIRECTIONS.includes(direction as Direction)) {
    errors.direction = "Direction must be long or short";
  }

  const entry_price = asNumber(o.entry_price);
  if (entry_price === null || entry_price <= 0) errors.entry_price = "Entry price must be > 0";

  const quantity = asNumber(o.quantity);
  if (quantity === null || quantity <= 0) errors.quantity = "Quantity must be > 0";

  const feesRes = asOptionalNumber(o.fees);
  const fees = feesRes.value ?? 0;
  if (feesRes.bad || fees < 0) errors.fees = "Fees must be ≥ 0";

  const riskRes = asOptionalNumber(o.risk_amount);
  if (riskRes.bad || (riskRes.value !== null && riskRes.value <= 0)) {
    errors.risk_amount = "Risk must be > 0 when provided";
  }

  if (!isValidIso(o.entry_time)) errors.entry_time = "Entry time must be a valid date";

  const exitPriceRes = asOptionalNumber(o.exit_price);
  if (exitPriceRes.bad || (exitPriceRes.value !== null && exitPriceRes.value <= 0)) {
    errors.exit_price = "Exit price must be > 0";
  }
  const exit_price = exitPriceRes.value;

  const exitTimeRaw = o.exit_time === "" ? null : (o.exit_time ?? null);
  let exit_time: string | null = null;
  if (exitTimeRaw !== null) {
    if (!isValidIso(exitTimeRaw)) errors.exit_time = "Exit time must be a valid date";
    else exit_time = new Date(exitTimeRaw as string).toISOString();
  }

  // exit price and exit time must be provided together
  if ((exit_price === null) !== (exit_time === null)) {
    const missing = exit_price === null ? "exit_price" : "exit_time";
    errors[missing] = "Exit price and exit time must be provided together";
  }

  if (!errors.entry_time && exit_time !== null) {
    const entryIso = new Date(o.entry_time as string).toISOString();
    if (exit_time < entryIso) errors.exit_time = "Exit time must be after entry time";
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    value: {
      symbol,
      asset_class: asset_class as AssetClass,
      direction: direction as Direction,
      entry_price: entry_price!,
      exit_price,
      quantity: quantity!,
      fees,
      risk_amount: riskRes.value,
      entry_time: new Date(o.entry_time as string).toISOString(),
      exit_time,
      strategy: asOptionalString(o.strategy),
      setup: asOptionalString(o.setup),
      notes: asOptionalString(o.notes),
    },
  };
}
