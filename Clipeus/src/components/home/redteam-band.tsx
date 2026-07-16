import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/shared/reveal";

export function RedteamBand() {
  return (
    <section
      className="text-foreground px-5 py-20 md:py-28"
      style={{
        background:
          "linear-gradient(115deg, var(--color-crimson-600) 0%, var(--color-plum-700) 55%, var(--color-violet-600) 100%)",
      }}
    >
      <div className="mx-auto max-w-3xl text-center">
        <Reveal>
          <p className="text-amber-300 font-mono text-xs font-medium tracking-[0.18em] uppercase">
            Explainability, not a black box
          </p>
          <h2 className="font-display mx-auto mt-3 max-w-2xl text-2xl font-semibold tracking-tight md:text-4xl">
            Every rule is a JSON file you can read and test
          </h2>
          <p className="text-foreground/80 mx-auto mt-4 max-w-xl text-sm leading-relaxed md:text-base">
            No hidden weights, no vendor scoring model — paste a real payload in the
            playground and see exactly which pattern fired and why.
          </p>
          <div className="mt-8 flex justify-center">
            <Link href="/playground">
              <Button size="lg">
                Try a real attack payload
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
