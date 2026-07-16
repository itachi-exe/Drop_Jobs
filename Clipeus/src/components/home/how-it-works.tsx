import { FileJson, ShieldCheck } from "lucide-react";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Reveal } from "@/components/shared/reveal";

const steps = [
  { title: "Receive", body: "Agent sends candidate text before acting." },
  { title: "Normalize", body: "Unicode cleanup and text normalization." },
  { title: "Match rules", body: "Rule engine loads JSON patterns and scans." },
  {
    title: "Score",
    body: "Weighted findings produce a 0–100 risk score + verdict.",
  },
];

const ruleFiles = [
  { label: "instruction_override.json", left: "12%" },
  { label: "financial.json", left: "38%" },
  { label: "role_override.json", left: "62%" },
  { label: "unicode.json", left: "88%" },
];

export function HowItWorks() {
  return (
    <section className="bg-on-light-bg border-on-light-border border-t px-5 py-16 md:py-24">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <div className="text-center">
            <p className="text-crimson-eyebrow font-mono text-xs font-medium tracking-[0.18em] uppercase">
              How it works
            </p>
            <h2 className="text-on-light-text font-display mx-auto mt-3 max-w-xl text-2xl font-semibold tracking-tight md:text-3xl">
              Explainable by design
            </h2>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-4 lg:grid-cols-2">
          <Reveal className="lg:row-span-2">
            <Card tone="light" className="on-light flex h-full flex-col">
              <CardTitle>Rules as data</CardTitle>

              <div className="relative mx-auto my-8 h-[190px] w-full max-w-md">
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="absolute inset-0 h-full w-full"
                  aria-hidden="true"
                >
                  {ruleFiles.map((file) => (
                    <line
                      key={file.label}
                      x1="50"
                      y1="20"
                      x2={file.left}
                      y2="80"
                      stroke="var(--color-violet-400)"
                      strokeOpacity="0.35"
                      strokeWidth="0.6"
                    />
                  ))}
                </svg>

                <div className="absolute top-0 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-violet-400/40 bg-white px-3 py-1.5 shadow-sm">
                  <ShieldCheck className="text-accent h-3.5 w-3.5" />
                  <span className="font-display text-on-light-text text-xs font-semibold">
                    Clipeus
                  </span>
                </div>

                {ruleFiles.map((file) => (
                  <div
                    key={file.label}
                    className="border-on-light-border absolute top-[80%] flex w-20 -translate-x-1/2 flex-col items-center gap-1 rounded-lg border bg-white px-2 py-2 text-center shadow-sm"
                    style={{ left: file.left }}
                  >
                    <FileJson className="text-accent h-3.5 w-3.5" />
                    <span className="text-on-light-muted font-mono text-[9px] leading-tight break-all">
                      {file.label}
                    </span>
                  </div>
                ))}
              </div>

              <CardDescription className="text-on-light-muted mt-auto">
                Every detection category is a JSON file under /rules. Adding a new
                category means adding a file — the scanner engine never changes.
              </CardDescription>
            </Card>
          </Reveal>

          <Reveal delay={0.08}>
            <Card tone="light" className="on-light">
              <CardTitle>Single Next.js app</CardTitle>
              <CardDescription className="text-on-light-muted">
                No microservices, no queues, no event buses. Clipeus runs as one
                Next.js application, start to finish.
              </CardDescription>
            </Card>
          </Reveal>

          <Reveal delay={0.16}>
            <Card tone="light" className="on-light">
              <CardTitle>Drop-in JSON rules</CardTitle>
              <CardDescription className="text-on-light-muted">
                Add a file under /rules and the rule engine loads it automatically
                at runtime — no code changes, no redeploy of the scanner.
              </CardDescription>
            </Card>
          </Reveal>
        </div>

        <div className="relative mt-14">
          <div className="bg-gradient-to-r from-transparent via-on-light-border to-transparent pointer-events-none absolute inset-x-0 top-[15px] hidden h-px md:block" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <Reveal key={step.title} delay={index * 0.08} className="relative z-10">
                <Card tone="light" className="on-light h-full">
                  <span className="bg-on-light-bg border-cta/30 text-cta inline-flex h-7 w-7 items-center justify-center rounded-full border font-mono text-xs">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <CardTitle className="mt-3">{step.title}</CardTitle>
                  <CardDescription className="text-on-light-muted">
                    {step.body}
                  </CardDescription>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
