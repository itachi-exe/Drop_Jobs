export function WsRedteam() {
  return (
    <section className="redteam on-dark" aria-labelledby="rt-title">
      <svg className="rt-glyph" viewBox="0 0 200 220" fill="none" aria-hidden="true">
        <path d="M100 10 170 45v45c0 45-30 78-70 98-40-20-70-53-70-98V45l70-35z" stroke="rgba(255,255,255,.08)" strokeWidth="2" />
        <path d="M76 80h48l9 28-33 40-33-40 9-28z" stroke="rgba(255,255,255,.08)" strokeWidth="2" />
      </svg>
      <div className="wrap">
        <p className="eyebrow" data-reveal="">Adversarial testing</p>
        <h2 className="h2" id="rt-title" data-reveal="">Try to break the rule engine</h2>
        <p data-reveal="">
          The playground runs the exact rules the API uses. Paste your nastiest
          injection attempts and watch every flagged span get explained.
        </p>
        <a className="btn btn-amber" href="/playground" data-reveal="">Open the playground</a>
      </div>
    </section>
  );
}
