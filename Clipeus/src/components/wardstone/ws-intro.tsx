export function WsIntro() {
  return (
    <section className="intro-band on-dark" aria-labelledby="intro-title">
      <div className="wrap">
        <div className="intro-panel" data-reveal="">
          <p className="eyebrow">Introducing Clipeus</p>
          <h2 className="h2" id="intro-title">One scan before every agent action</h2>
          <p>
            Clipeus analyzes agent-bound text with deterministic rules — regex, Unicode
            heuristics, and weighted scoring — then returns an explainable risk verdict.
            It advises; your agent decides. No LLMs, no black boxes.
          </p>
        </div>
      </div>
    </section>
  );
}
