"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Calculator,
  CandlestickChart,
  LayoutDashboard,
  LineChart,
  Plus,
  Settings,
  Trophy,
} from "lucide-react";
import { RANGES, normalizeRange, type RangeKey } from "@/lib/range";
import { useDrawer } from "./Providers";

const NAV_GROUPS = [
  {
    label: "Workspace",
    items: [
      { href: "/", label: "Dashboard", icon: LayoutDashboard },
      { href: "/journal", label: "Journal", icon: BookOpen },
    ],
  },
  {
    label: "Intelligence",
    items: [{ href: "/analytics", label: "Analytics", icon: BarChart3 }],
  },
  {
    label: "Network",
    items: [{ href: "/leaderboard", label: "Leaderboard", icon: Trophy }],
  },
  {
    label: "Markets",
    items: [
      { href: "/markets", label: "Markets", icon: CandlestickChart },
      { href: "/charts", label: "Charts", icon: LineChart },
    ],
  },
  {
    label: "Tools",
    items: [
      { href: "/calculator", label: "Calculator", icon: Calculator },
      { href: "/settings", label: "Settings", icon: Settings },
    ],
  },
];

const NAV = NAV_GROUPS.flatMap((g) => g.items);

const RANGE_LABELS: Record<RangeKey, string> = {
  "7d": "7D",
  "30d": "30D",
  "90d": "90D",
  ytd: "YTD",
  all: "ALL",
};

function WaveMark({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M2 15c2.5-6 5-9 7.5-9 3.5 0 4 5.5 7 5.5 1.8 0 3.3-1.3 4.5-4-1 6.8-3.2 10-6.5 10-3.8 0-4.6-5-7.5-5-1.7 0-3.4.9-5 2.5Z"
        fill="url(#wave)"
      />
      <defs>
        <linearGradient id="wave" x1="2" y1="6" x2="21" y2="18">
          <stop stopColor="#1B92FF" />
          <stop offset="1" stopColor="#0D5CB3" />
        </linearGradient>
      </defs>
    </svg>
  );
}

const BOTTOM_LABELS: Record<string, string> = {
  Leaderboard: "Leaders",
  Calculator: "Calc",
};

function NavLinks({ variant }: { variant: "side" | "bottom" }) {
  const pathname = usePathname();
  const search = useSearchParams();
  const range = normalizeRange(search.get("range"));
  const qs = range === "all" ? "" : `?range=${range}`;

  if (variant === "bottom") {
    return (
      <>
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={`${href}${qs}`}
              aria-label={label}
              className={`flex flex-1 cursor-pointer flex-col items-center gap-0.5 py-2 text-[10px] transition-colors duration-200 ${
                active ? "text-accent" : "text-muted hover:text-ink"
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden />
              {BOTTOM_LABELS[label] ?? label}
            </Link>
          );
        })}
      </>
    );
  }

  return (
    <>
      {NAV_GROUPS.map((group) => (
        <div key={group.label} className="flex flex-col gap-1">
          <p className="hidden px-3 pb-1 pt-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted/70 lg:block">
            {group.label}
          </p>
          {group.items.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={`${href}${qs}`}
                aria-label={label}
                className={`relative flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-200 lg:justify-start ${
                  active
                    ? "bg-[rgba(27,146,255,0.12)] text-accent"
                    : "text-muted hover:bg-surface-2 hover:text-ink"
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-accent" />
                )}
                <Icon className="h-5 w-5 shrink-0" aria-hidden />
                <span className="hidden lg:inline">{label}</span>
              </Link>
            );
          })}
        </div>
      ))}
    </>
  );
}

function RangePills() {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const current = normalizeRange(search.get("range"));

  const setRange = (r: RangeKey) => {
    const params = new URLSearchParams(search.toString());
    if (r === "all") params.delete("range");
    else params.set("range", r);
    const qs = params.toString();
    router.replace(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
  };

  return (
    <div
      role="group"
      aria-label="Date range"
      className="flex items-center gap-1 rounded-lg border border-line bg-surface p-1"
    >
      {RANGES.map((r) => (
        <button
          key={r}
          type="button"
          onClick={() => setRange(r)}
          aria-pressed={current === r}
          className={`cursor-pointer rounded-md px-2.5 py-1 font-mono text-xs font-medium transition-colors duration-200 ${
            current === r
              ? "bg-[rgba(27,146,255,0.12)] text-accent"
              : "text-muted hover:text-ink"
          }`}
        >
          {RANGE_LABELS[r]}
        </button>
      ))}
    </div>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const drawer = useDrawer();
  const title = NAV.find((n) => n.href === pathname)?.label ?? "Nami";

  return (
    <div className="flex min-h-screen">
      {/* sidebar ≥768px; icon rail 768–1024, full at ≥1024 */}
      <aside className="sticky top-0 hidden h-screen w-16 shrink-0 flex-col border-r border-line bg-surface md:flex lg:w-[230px]">
        <Link
          href="/"
          className="flex cursor-pointer items-center gap-2.5 px-4 py-5 lg:px-5"
          aria-label="Nami home"
        >
          <WaveMark className="h-7 w-7 shrink-0" />
          <span className="hidden font-mono text-lg font-semibold tracking-[0.2em] lg:inline">
            NAMI
          </span>
        </Link>
        <nav className="flex flex-col gap-1 px-2.5 lg:px-3" aria-label="Main">
          <NavLinks variant="side" />
        </nav>
        <div className="mt-auto hidden px-5 pb-5 text-[11px] text-muted lg:block">
          Local-first trading journal
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-line bg-surface px-4 md:px-6">
          <div className="flex items-center gap-2.5">
            <WaveMark className="h-6 w-6 md:hidden" />
            <h1 className="text-lg font-semibold">{title}</h1>
          </div>
          <div className="flex items-center gap-2 md:gap-3">
            <RangePills />
            <button
              type="button"
              onClick={drawer.openNew}
              className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#3ba2ff]"
            >
              <Plus className="h-4 w-4" aria-hidden />
              <span className="hidden sm:inline">Add Trade</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-5 pb-24 md:px-6 md:pb-8">
          {children}
        </main>
      </div>

      {/* mobile bottom tab bar */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-surface md:hidden"
        aria-label="Main mobile"
      >
        <NavLinks variant="bottom" />
      </nav>
    </div>
  );
}
