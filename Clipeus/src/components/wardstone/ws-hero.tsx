import { loadRules } from "@/lib/rules/loader";

export function WsHero() {
  const rules = loadRules();
  const ruleCount = rules.length;
  const patternCount = rules.reduce((n, r) => n + r.patterns.length, 0);

  return (
    <section className="hero on-dark" id="top" aria-labelledby="hero-title">
      <svg className="hero-decor k1" viewBox="0 0 200 200" fill="none" aria-hidden="true">
        <path d="M60 30h80l24 54-64 90-64-90 24-54z" stroke="rgba(155,125,255,.14)" strokeWidth="1.2" />
      </svg>
      <svg className="hero-decor k2" viewBox="0 0 200 200" fill="none" aria-hidden="true">
        <path d="M60 30h80l24 54-64 90-64-90 24-54z" stroke="rgba(155,125,255,.12)" strokeWidth="1" />
        <path d="M75 52h50l15 34-40 56-40-56 15-34z" stroke="rgba(255,160,46,.1)" strokeWidth="1" />
      </svg>
      <svg className="hero-decor k3" viewBox="0 0 200 200" fill="none" aria-hidden="true">
        <path d="M60 30h80l24 54-64 90-64-90 24-54z" stroke="rgba(155,125,255,.1)" strokeWidth="1.2" />
      </svg>
      <div className="wrap">
        <h1 id="hero-title">
          Scan every prompt<br />
          <span className="grad-text">before money moves.</span>
        </h1>
        <p className="hero-sub">Every agent input. One deterministic verdict. Zero LLM calls.</p>
        <div className="hero-ctas">
          <a className="btn btn-amber" href="/playground">Open playground</a>
          <a className="btn btn-ghost" href="#platform">Explore the platform</a>
        </div>

        <div className="logo-strip">
          <p className="logo-kicker eyebrow">Real numbers from this codebase — built for OKX.AI Genesis</p>
          <ul className="logo-grid" aria-label="Project facts">
            <li className="logo-card">
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><rect x="1" y="1" width="12" height="12" rx="3" fill="none" stroke="currentColor" strokeWidth="1.4" /><circle cx="7" cy="7" r="2.4" fill="currentColor" /></svg>
              <span className="lg-caps">{ruleCount} RULE FILES</span>
            </li>
            <li className="logo-card"><span className="lg-mono">{patternCount}_patterns</span></li>
            <li className="logo-card"><span className="lg-slab">&lt;2ms scans</span></li>
            <li className="logo-card">
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1l6 6-6 6-6-6 6-6z" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
              <span className="lg-wide">0 LLM CALLS</span>
            </li>
            <li className="logo-card"><span className="lg-soft">MIT license</span></li>
            <li className="logo-card"><span className="lg-caps">1 ENDPOINT</span></li>
            <li className="logo-card"><span className="lg-slab">0–100 score</span></li>
            <li className="logo-card">
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6" fill="none" stroke="currentColor" strokeWidth="1.4" /><circle cx="7" cy="7" r="2" fill="currentColor" /></svg>
              <span className="lg-mono">3_verdicts</span>
            </li>
            <li className="logo-card"><span className="lg-wide">5 CONTEXTS</span></li>
            <li className="logo-card"><span className="lg-soft">6 actions</span></li>
            <li className="logo-card"><span className="lg-slab">Zod validated</span></li>
            <li className="logo-card">
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M1 10 7 3l6 7" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <span className="lg-caps">TS STRICT</span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
