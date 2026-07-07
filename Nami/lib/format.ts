const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: "$",
  EUR: "€",
  NGN: "₦",
  USDT: "₮",
};

export function currencySymbol(code: string): string {
  return CURRENCY_SYMBOLS[code] ?? `${code} `;
}

/** +$1,234.56 / -$1,234.56 — always signed for PnL displays. */
export function fmtPnl(value: number, currency = "USD"): string {
  const sign = value > 0 ? "+" : value < 0 ? "-" : "";
  return `${sign}${currencySymbol(currency)}${Math.abs(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/** Compact signed PnL for calendar cells: +$243, -$1.2K */
export function fmtPnlCompact(value: number, currency = "USD"): string {
  const sign = value > 0 ? "+" : value < 0 ? "-" : "";
  const abs = Math.abs(value);
  const num =
    abs >= 1000
      ? `${(abs / 1000).toLocaleString("en-US", { maximumFractionDigits: 1 })}K`
      : abs.toLocaleString("en-US", { maximumFractionDigits: 0 });
  return `${sign}${currencySymbol(currency)}${num}`;
}

export function fmtMoney(value: number, currency = "USD"): string {
  return `${currencySymbol(currency)}${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function fmtPct(value: number, dp = 1): string {
  return `${(value * 100).toFixed(dp)}%`;
}

export function fmtNum(value: number, dp = 2): string {
  if (!Number.isFinite(value)) return "∞";
  return value.toLocaleString("en-US", { maximumFractionDigits: dp });
}

export function fmtPrice(value: number): string {
  return value.toLocaleString("en-US", { maximumFractionDigits: 5 });
}

export function fmtDuration(minutes: number): string {
  if (minutes < 60) return `${Math.round(minutes)}m`;
  if (minutes < 1440) {
    const h = Math.floor(minutes / 60);
    const m = Math.round(minutes % 60);
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  }
  const d = Math.floor(minutes / 1440);
  const h = Math.round((minutes % 1440) / 60);
  return h > 0 ? `${d}d ${h}h` : `${d}d`;
}

export function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function fmtDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
