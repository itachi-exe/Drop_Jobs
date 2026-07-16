export function WsEnterprise() {
  return (
    <section className="enterprise" id="enterprise" aria-labelledby="ent-title">
      <div className="wrap">
        <p className="eyebrow" data-reveal="">Deterministic. Explainable. Fast.</p>
        <h2 className="h2" id="ent-title" data-reveal="">Explainable by design</h2>

        <div className="ent-grid">
          <div className="ent-card ent-tall" data-reveal="">
            <h3>Rules as data by default</h3>
            <div className="hub" aria-hidden="true">
              <div className="hub-col">
                <span className="hub-node drift">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 4c-2 0-3 1.5-3 3.5S4 11 3 12c1 1 2 2.5 2 4.5S6 20 8 20M16 4c2 0 3 1.5 3 3.5s1 3.5 2 4.5c-1 1-2 2.5-2 4.5s-1 3.5-3 3.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
                </span>
                <span className="hub-node drift d2">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m12 3 1.9 5.6L20 10l-5 3.4 1.4 6L12 16l-4.4 3.4 1.4-6L4 10l6.1-1.4L12 3z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
                </span>
                <span className="hub-node drift d3">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3" stroke="currentColor" strokeWidth="1.7" /><path d="M9 4v16M4 9h16" stroke="currentColor" strokeWidth="1.2" /></svg>
                </span>
              </div>
              <div className="hub-core">
                <svg width="44" height="44" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2 20 6v5c0 5-3.4 8.8-8 11-4.6-2.2-8-6-8-11V6l8-4z" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" /><path d="M9.2 9h5.6l1 3.2-3.8 4.6-3.8-4.6L9.2 9z" fill="#FFA02E" /></svg>
              </div>
              <div className="hub-col">
                <span className="hub-node drift d2">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M17 17a5 5 0 0 0-.9-9.9A6 6 0 0 0 4.5 9.5 4 4 0 0 0 6 17h11z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /></svg>
                </span>
                <span className="hub-node drift">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2.5" stroke="currentColor" strokeWidth="1.7" /><path d="M12 2v4M12 18v4M2 12h4M18 12h4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
                </span>
                <span className="hub-node drift d3">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m13 2-8 12h6l-2 8 8-12h-6l2-8z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
                </span>
              </div>
            </div>
            <p className="hub-caption">
              Eleven JSON files define every detection. Add a file and the scanner
              speaks a new category — the engine code never changes.
            </p>
          </div>

          <div className="ent-card" data-reveal="">
            <span className="ent-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3m-9 0h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zm3 6h6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
            <h3>One REST endpoint</h3>
            <p>
              POST /api/scan takes content plus a pending action and returns score,
              verdict, flagged spans, and reasons in a single JSON response.
            </p>
          </div>

          <div className="ent-card" data-reveal="">
            <span className="ent-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M17 17a5 5 0 0 0-.9-9.9A6 6 0 0 0 4.5 9.5 4 4 0 0 0 6 17M12 12v9m0-9 3 3m-3-3-3 3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
            <h3>Runs anywhere Node runs</h3>
            <p>
              Self-host the whole app. Scans are local and deterministic — no external
              calls, no model drift. Same input, same output.
            </p>
          </div>
        </div>

        <ol className="steps">
          <li className="step" data-reveal="">
            <span className="step-num" aria-hidden="true">01</span>
            <h3>Receive</h3>
            <p>Your agent sends candidate text before acting on it.</p>
          </li>
          <li className="step" data-reveal="">
            <span className="step-num" aria-hidden="true">02</span>
            <h3>Match</h3>
            <p>NFKC-normalized text runs against every pattern in /rules.</p>
          </li>
          <li className="step" data-reveal="">
            <span className="step-num" aria-hidden="true">03</span>
            <h3>Score</h3>
            <p>Weighted findings roll up to a 0–100 risk score and verdict.</p>
          </li>
        </ol>
      </div>
    </section>
  );
}
