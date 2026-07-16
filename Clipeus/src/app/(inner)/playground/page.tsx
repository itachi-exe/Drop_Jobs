import type { Metadata } from "next";
import { PlaygroundClient } from "@/components/playground/playground-client";

export const metadata: Metadata = {
  title: "Playground",
  description: "Scan live text for prompt injection risk with Clipeus.",
};

export default function PlaygroundPage() {
  return (
    <div className="px-5 py-14 md:py-20">
      <div className="mx-auto mb-10 max-w-6xl">
        <p className="text-xs font-medium tracking-[0.18em] text-accent uppercase">
          Playground
        </p>
        <h1 className="font-display mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
          Test Clipeus on real content
        </h1>
        <p className="mt-3 max-w-2xl text-muted">
          Every scan hits the production API route. No mocked responses.
        </p>
      </div>
      <PlaygroundClient />
    </div>
  );
}
