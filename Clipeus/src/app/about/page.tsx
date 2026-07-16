import type { Metadata } from "next";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "About",
  description: "About Clipeus and the OKX.AI Genesis Hackathon submission.",
};

export default function AboutPage() {
  return (
    <div className="px-5 py-14 md:py-20">
      <div className="mx-auto max-w-3xl">
        <p className="text-xs font-medium tracking-[0.18em] text-accent uppercase">
          About
        </p>
        <h1 className="font-display mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
          Security that stays out of the way
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted">
          Clipeus is a focused hackathon MVP built for the OKX.AI Genesis track.
          It protects AI-powered crypto agents from prompt injection and manipulation by
          analyzing text before actions execute — without ever blocking or deciding on
          behalf of the agent.
        </p>

        <div className="mt-10 space-y-4">
          <Card>
            <CardTitle>Product stance</CardTitle>
            <CardDescription>
              Advise, don&apos;t decide. Deterministic detections beat black-box
              classifiers when teams need to audit why a request looked dangerous.
            </CardDescription>
          </Card>
          <Card>
            <CardTitle>What we refused to build</CardTitle>
            <CardDescription>
              No LLMs, embeddings, RAG, or ML classifiers. Detection is regex, Unicode
              analysis, and weighted heuristics — fast enough for every agent turn.
            </CardDescription>
          </Card>
          <Card id="okx">
            <CardTitle>OKX.AI Genesis</CardTitle>
            <CardDescription>
              Built as a polished, immediately runnable submission that demonstrates a real
              solution for agent security in crypto workflows.
            </CardDescription>
          </Card>
        </div>
      </div>
    </div>
  );
}
