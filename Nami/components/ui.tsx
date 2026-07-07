"use client";

import type { ReactNode } from "react";

export function Card({
  title,
  action,
  children,
  className = "",
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-xl border border-line bg-surface p-4 md:p-5 ${className}`}>
      {(title || action) && (
        <div className="mb-3 flex items-center justify-between gap-2">
          {title && (
            <h2 className="text-xs font-medium uppercase tracking-wider text-muted">{title}</h2>
          )}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

/** Signed PnL text — BLUE for profit, RED for loss (TraderWaves palette rule). */
export function PnlText({ value, children }: { value: number; children: ReactNode }) {
  const color = value > 0 ? "text-accent" : value < 0 ? "text-loss" : "text-muted";
  return <span className={`tnum font-mono ${color}`}>{children}</span>;
}

export function DirectionChip({ direction }: { direction: "long" | "short" }) {
  return direction === "long" ? (
    <span className="rounded-md bg-[rgba(27,146,255,0.12)] px-1.5 py-0.5 text-[11px] font-semibold uppercase text-accent">
      Long
    </span>
  ) : (
    <span className="rounded-md border border-loss/50 bg-[rgba(239,68,68,0.12)] px-1.5 py-0.5 text-[11px] font-semibold uppercase text-loss">
      Short
    </span>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`skeleton ${className}`} aria-hidden />;
}

export const CHART_TOOLTIP_STYLE = {
  backgroundColor: "#1C212E",
  border: "1px solid #232A3A",
  borderRadius: 12,
  color: "#E6EAF2",
  fontSize: 12,
} as const;

export const inputClass =
  "w-full rounded-lg border border-line bg-surface-2 px-3 py-2 text-sm text-ink placeholder:text-muted transition-colors duration-200 focus:border-accent";

export function Field({
  label,
  error,
  children,
  htmlFor,
}: {
  label: string;
  error?: string;
  children: ReactNode;
  htmlFor?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={htmlFor} className="text-xs font-medium text-muted">
        {label}
      </label>
      {children}
      {error && <p className="text-xs text-loss">{error}</p>}
    </div>
  );
}
