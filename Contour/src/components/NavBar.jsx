export default function NavBar({ onNavigate, onOpenDashboard }) {
  return (
    <header className="sticky top-0 z-50 border-b border-hairline bg-ink/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-8">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate("top")}
            className="flex items-center gap-2 text-[15px] font-semibold tracking-tight text-paper"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-[6px] bg-paper text-ink">
              <svg width="12" height="12" viewBox="0 0 48 48" fill="none">
                <circle cx="12" cy="24" r="5" fill="currentColor" />
                <circle cx="36" cy="12" r="5" fill="currentColor" />
                <circle cx="36" cy="36" r="5" fill="currentColor" />
                <path d="M15 22.5L33 13.5M15 25.5L33 34.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </span>
            Conduit
          </button>
          <span className="flex items-center gap-1.5 rounded-full border border-hairline-strong px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-paper-dim">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-signal" />
            </span>
            Mantle · live
          </span>
        </div>

        <nav className="flex items-center gap-8 font-mono text-[13px] text-paper-dim">
          <button onClick={() => onNavigate("ecosystem")} className="transition-colors hover:text-paper">
            Dashboard
          </button>
          <button onClick={() => onNavigate("how-it-works")} className="transition-colors hover:text-paper">
            How it works
          </button>
          <button onClick={() => onNavigate("footer")} className="transition-colors hover:text-paper">
            Docs
          </button>
        </nav>

        <button
          onClick={onOpenDashboard}
          className="rounded-full bg-paper px-4 py-2 text-[13px] font-medium text-ink transition-opacity hover:opacity-85"
        >
          Open Dashboard
        </button>
      </div>
    </header>
  );
}
