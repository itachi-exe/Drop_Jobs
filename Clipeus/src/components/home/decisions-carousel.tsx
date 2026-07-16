import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Reveal } from "@/components/shared/reveal";

const decisions = [
  {
    title: "No ML or LLM in the loop",
    body: "Detection runs on regex and heuristics only — no model calls, no training data, no drift. That keeps every verdict explainable and exactly reproducible, and it was a hard constraint of the hackathon build.",
  },
  {
    title: "Advise, never decide",
    body: "The API returns a risk report — score, verdict, flagged segments, reasons. Whether to block or allow the pending action is always the calling system's call, never ours.",
  },
  {
    title: "Rules live in JSON files",
    body: "Extending a detection category means adding a file under /rules, not shipping new scanner code. The rule engine loads it automatically.",
  },
];

const comparison = [
  { label: "Explainability", rules: "Exact match + reason string", ml: "Confidence score only" },
  { label: "Latency", rules: "<2ms, fully local", ml: "50–2000ms, network call" },
  { label: "Determinism", rules: "Same input → same output", ml: "Drifts across model versions" },
  { label: "Auditability", rules: "Every rule is a readable JSON file", ml: "Weights are opaque" },
  { label: "Setup cost", rules: "Drop in a JSON file", ml: "Label data, train, evaluate" },
];

export function DecisionsCarousel() {
  return (
    <section className="bg-on-light-bg px-5 py-16 md:py-20">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="text-crimson-eyebrow font-mono text-xs tracking-[0.18em] uppercase">
            Why it&apos;s built this way
          </p>
          <h2 className="font-display text-on-light-text mt-3 max-w-2xl text-2xl font-semibold tracking-tight md:text-3xl">
            Decisions, not marketing
          </h2>
          <p className="text-on-light-muted mt-3 max-w-xl text-sm leading-relaxed">
            Clipeus is a hackathon MVP, not a company with a sales deck. Here is the
            reasoning behind a few of its choices.
          </p>
        </Reveal>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {decisions.map((item, i) => (
            <Reveal key={item.title} delay={i * 0.08}>
              <Card tone="light" className="h-full">
                <CardTitle className="text-on-light-text">{item.title}</CardTitle>
                <CardDescription className="text-on-light-muted">{item.body}</CardDescription>
              </Card>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.24}>
          <Card tone="light" className="mt-4 overflow-hidden p-0">
            <div className="border-on-light-border text-on-light-muted grid grid-cols-3 border-b px-4 py-3 text-xs tracking-wide uppercase sm:px-6">
              <span>Signal</span>
              <span className="text-violet-600">Clipeus (rules)</span>
              <span>Typical ML classifier</span>
            </div>
            {comparison.map((row) => (
              <div
                key={row.label}
                className="border-on-light-border grid grid-cols-3 border-b px-4 py-4 text-sm last:border-b-0 sm:px-6"
              >
                <span className="text-on-light-text font-medium">{row.label}</span>
                <span className="text-on-light-text">{row.rules}</span>
                <span className="text-on-light-muted">{row.ml}</span>
              </div>
            ))}
          </Card>
        </Reveal>
      </div>
    </section>
  );
}
