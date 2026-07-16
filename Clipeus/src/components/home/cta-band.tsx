import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/shared/reveal";

export function CtaBand() {
  return (
    <section className="px-5 pb-20 md:pb-28">
      <Reveal>
        <div className="glass mx-auto max-w-5xl overflow-hidden rounded-3xl px-6 py-14 text-center md:px-14">
          <p className="text-accent font-mono text-xs tracking-[0.18em] uppercase">
            Try it now
          </p>
          <h2 className="font-display mx-auto mt-3 max-w-xl text-2xl font-semibold tracking-tight md:text-3xl">
            Open the playground and try it yourself
          </h2>
          <p className="text-muted mx-auto mt-3 max-w-md text-sm leading-relaxed">
            Paste real content, pick a pending action, and watch the rule engine score
            it live — no signup, no sales call.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/playground">
              <Button size="lg">
                Open playground
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/docs">
              <Button variant="secondary" size="lg">
                Read the API
              </Button>
            </Link>
          </div>
          <p className="text-muted mt-8 font-mono text-[11px] tracking-[0.18em] uppercase">
            MIT licensed · Rule-based · Zero LLM calls
          </p>
        </div>
      </Reveal>
    </section>
  );
}
