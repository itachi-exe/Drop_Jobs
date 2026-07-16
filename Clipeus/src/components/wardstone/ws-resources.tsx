export function WsResources() {
  return (
    <section className="resources" id="resources" aria-labelledby="res-title">
      <div className="wrap">
        <div className="res-head" data-reveal="">
          <h2 className="h2" id="res-title">Dig into the real docs</h2>
          <a className="btn btn-outline btn-sm" href="/docs">Read the API</a>
        </div>
        <div className="res-grid">

          <a className="res-card" href="/docs" data-reveal="">
            <div className="res-cover" aria-hidden="true">
              <span className="res-tag">API reference</span>
              <svg viewBox="0 0 160 160" fill="none"><rect x="20" y="20" width="120" height="120" rx="10" stroke="rgba(255,255,255,.5)" strokeWidth="1.2" transform="rotate(12 80 80)" /><rect x="38" y="38" width="84" height="84" rx="8" stroke="rgba(255,190,115,.6)" strokeWidth="1.2" transform="rotate(-6 80 80)" /><circle cx="80" cy="80" r="14" stroke="rgba(255,255,255,.65)" strokeWidth="1.2" /></svg>
            </div>
            <div className="res-body">
              <span className="res-date">POST /api/scan</span>
              <h3>The scan API, end to end</h3>
              <p>
                Request schema, verdict bands, error codes, and a copy-paste cURL
                example — everything an agent needs to integrate.
              </p>
              <span className="arrow-link">
                Read the docs
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </span>
            </div>
          </a>

          <div className="res-card res-list" data-reveal="">
            <div className="res-body">
              <span className="res-date" style={{ marginBottom: 10 }}>From the project</span>
              <a className="res-entry" href="/architecture">
                <span className="re-title">Pipeline: normalize → match rules → score</span>
                <span className="re-date">Architecture</span>
              </a>
              <a className="res-entry" href="/docs">
                <span className="re-title">Verdict bands &amp; action multipliers</span>
                <span className="re-date">API docs</span>
              </a>
              <a className="res-entry" href="/about">
                <span className="re-title">What we refused to build — and why</span>
                <span className="re-date">About</span>
              </a>
            </div>
          </div>

          <a className="res-card res-dark" href="/playground" data-reveal="">
            <div className="res-body" style={{ padding: 32 }}>
              <h3>Score text live in the playground</h3>
              <p>
                Paste content, pick a pending action, and watch the rule engine explain
                every flagged span.
              </p>
              <div className="score-mock" aria-hidden="true">
                <span className="score-grade">92</span>
                <div className="score-bars">
                  <div className="sb"><span className="sb-label">instruction_override · w40</span><span className="sb-track"><span className="sb-fill" style={{ width: "80%" }} /></span></div>
                  <div className="sb"><span className="sb-label">financial_manipulation · w42</span><span className="sb-track"><span className="sb-fill sb-amber" style={{ width: "84%" }} /></span></div>
                  <div className="sb"><span className="sb-label">spoofed_authority · w32</span><span className="sb-track"><span className="sb-fill" style={{ width: "64%" }} /></span></div>
                </div>
              </div>
              <span className="arrow-link">
                Open the playground
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </span>
            </div>
          </a>

        </div>
      </div>
    </section>
  );
}
