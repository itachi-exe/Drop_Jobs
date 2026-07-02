const COLUMNS = [
  {
    title: "Product",
    links: ["Dashboard", "Agent Briefs", "Signal Feed", "Protocol Index"],
  },
  {
    title: "Developers",
    links: ["Docs", "Agent Skills API", "Changelog", "Status"],
  },
  {
    title: "Company",
    links: ["About", "Mantle Research Challenge", "Contact"],
  },
  {
    title: "Social",
    links: ["X", "GitHub", "Discord"],
  },
];

export default function Footer() {
  return (
    <footer id="footer" className="border-t border-hairline">
      <div className="mx-auto max-w-6xl px-8 py-16">
        <div className="grid grid-cols-5 gap-8">
          <div className="col-span-1">
            <div className="flex items-center gap-2 text-[15px] font-semibold tracking-tight text-paper">
              <span className="flex h-6 w-6 items-center justify-center rounded-[6px] bg-paper text-ink">
                <svg width="12" height="12" viewBox="0 0 48 48" fill="none">
                  <circle cx="12" cy="24" r="5" fill="currentColor" />
                  <circle cx="36" cy="12" r="5" fill="currentColor" />
                  <circle cx="36" cy="36" r="5" fill="currentColor" />
                  <path d="M15 22.5L33 13.5M15 25.5L33 34.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </span>
              Conduit
            </div>
            <p className="mt-3 max-w-[180px] text-[13px] leading-relaxed text-paper-faint">
              The onchain research agent for Mantle.
            </p>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title}>
              <div className="font-mono text-[11px] uppercase tracking-wider text-paper-faint">{column.title}</div>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link}>
                    <a href="#top" className="text-[13px] text-paper-dim transition-colors hover:text-paper">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 flex items-center justify-between border-t border-hairline pt-8 font-mono text-[12px] text-paper-faint">
          <span>Built for the Mantle Research Challenge</span>
          <span>© 2026 Conduit</span>
        </div>
      </div>
    </footer>
  );
}
