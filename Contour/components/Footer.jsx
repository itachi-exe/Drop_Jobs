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

export default function Footer({ onOpenDocs }) {
  return (
    <footer id="footer" className="border-t border-hairline">
      <div className="mx-auto max-w-6xl px-8 py-16">
        <div className="grid grid-cols-5 gap-8">
          <div className="col-span-1">
            <div className="flex items-center gap-2 text-[15px] font-semibold tracking-tight text-paper">
              <img src="/conduit-logo.png" alt="" width={24} height={24} className="h-6 w-6 rounded-[6px]" />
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
                {column.links.map((link) =>
                  link === "Docs" ? (
                    <li key={link}>
                      <button
                        onClick={onOpenDocs}
                        className="text-[13px] text-paper-dim transition-colors hover:text-paper"
                      >
                        {link}
                      </button>
                    </li>
                  ) : (
                    <li key={link}>
                      <a href="#top" className="text-[13px] text-paper-dim transition-colors hover:text-paper">
                        {link}
                      </a>
                    </li>
                  )
                )}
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
