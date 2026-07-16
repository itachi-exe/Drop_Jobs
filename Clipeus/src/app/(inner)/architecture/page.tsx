import type { Metadata } from "next";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Architecture",
  description: "Clipeus system architecture and scan pipeline.",
};

const layers = [
  {
    title: "Frontend",
    body: "Next.js App Router pages — marketing, playground, docs — calling the same API agents use.",
  },
  {
    title: "REST API",
    body: "POST /api/scan validates with Zod, then hands content to the scanner.",
  },
  {
    title: "Scanner Engine",
    body: "Normalizes text, runs Unicode inspection, orchestrates rule matching and scoring.",
  },
  {
    title: "Rule Engine",
    body: "Loads every JSON file from /rules at runtime. Patterns compile to RegExp.",
  },
  {
    title: "Scoring Engine",
    body: "Dedupes overlapping findings, sums weights, applies action multiplier, emits verdict.",
  },
  {
    title: "JSON Response",
    body: "Risk score, verdict, categories, flagged segments, explanation, confidence, timing.",
  },
];

export default function ArchitecturePage() {
  return (
    <div className="px-5 py-14 md:py-20">
      <div className="mx-auto max-w-3xl">
        <p className="text-xs font-medium tracking-[0.18em] text-accent uppercase">
          Architecture
        </p>
        <h1 className="font-display mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
          Clean pipeline. No microservices.
        </h1>
        <p className="mt-3 text-muted">
          Clipeus is intentionally monolithic: one Next.js app, one scan route, one
          rules directory.
        </p>

        <Card className="mt-10 overflow-hidden p-0">
          <div className="border-b border-accent/10 bg-surface px-6 py-4 font-mono text-xs text-muted">
            scan pipeline
          </div>
          <ol className="space-y-0 px-6 py-2">
            {layers.map((layer, index) => (
              <li
                key={layer.title}
                className="border-b border-accent/10 py-5 last:border-b-0"
              >
                <div className="flex items-start gap-4">
                  <span className="font-mono text-xs text-accent">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h2 className="font-display text-lg font-semibold">{layer.title}</h2>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{layer.body}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </Card>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <Card>
            <CardTitle>Rules as data</CardTitle>
            <CardDescription>
              Adding a category means adding a JSON file. The loader reads the directory —
              scanner code stays untouched.
            </CardDescription>
          </Card>
          <Card>
            <CardTitle>Explainability first</CardTitle>
            <CardDescription>
              Every match returns the exact substring and a reason string derived from the
              rule definition.
            </CardDescription>
          </Card>
        </div>
      </div>
    </div>
  );
}
