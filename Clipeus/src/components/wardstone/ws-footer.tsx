export function WsFooter() {
  return (
    <footer>
      <div className="wrap">
        <div className="foot-grid">
          <div>
            <a className="brand" href="#top" aria-label="Clipeus home">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.png?v=2" alt="" width={52} height={52} style={{ objectFit: "contain" }} />
              <span className="brand-name">Clipeus</span>
            </a>
            <p className="foot-mission">Deterministic prompt-injection scanning for AI crypto agents.</p>
            <div className="socials">
              <a href="/playground" aria-label="Open the playground">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 7 5 5-5 5M12 17h7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </a>
              <a href="/docs" aria-label="API documentation">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 19.5A2.5 2.5 0 0 0 6.5 22H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </a>
              <a href="/api/scan" aria-label="Scan API health check">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 4c-2 0-3 1.5-3 3.5S4 11 3 12c1 1 2 2.5 2 4.5S6 20 8 20M16 4c2 0 3 1.5 3 3.5s1 3.5 2 4.5c-1 1-2 2.5-2 4.5s-1 3.5-3 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
              </a>
            </div>
          </div>
          <div className="foot-col">
            <p className="foot-title">Platform</p>
            <ul>
              <li><a href="#platform">For Task Agents</a></li>
              <li><a href="#platform">For Wallet Signers</a></li>
              <li><a href="#platform">For MCP &amp; REST</a></li>
              <li><a href="#enterprise">Rules as data</a></li>
              <li><a href="#walkthrough">Live scan</a></li>
            </ul>
          </div>
          <div className="foot-col">
            <p className="foot-title">Resources</p>
            <ul>
              <li><a href="/docs">API Docs</a></li>
              <li><a href="/architecture">Architecture</a></li>
              <li><a href="/playground">Playground</a></li>
              <li><a href="/api/scan">Scan API health</a></li>
              <li><a href="#principles">Design principles</a></li>
            </ul>
          </div>
          <div className="foot-col">
            <p className="foot-title">Project</p>
            <ul>
              <li><a href="/about">About</a></li>
              <li><a href="/about#okx">OKX.AI Genesis</a></li>
              <li><a href="/about">MIT License</a></li>
            </ul>
          </div>
        </div>
        <hr className="foot-rule" />
        <div className="foot-bottom">
          <p>© 2026 Clipeus. Built for the OKX.AI Genesis Hackathon.</p>
          <div className="foot-legal">
            <a href="/docs">API</a>
            <a href="/playground">Playground</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
