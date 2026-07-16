import { Reveal } from "@/components/shared/reveal";

export function IntroBand() {
  return (
    <section className="px-5 py-16 md:py-20">
      <div className="mx-auto max-w-4xl">
        <Reveal>
          <div className="glass border-accent/25 rounded-3xl border px-6 py-14 text-center md:px-16 md:py-16">
            <p className="font-mono text-xs font-medium tracking-[0.18em] text-cta uppercase">
              Introducing Clipeus
            </p>
            <h2 className="font-display mx-auto mt-4 max-w-2xl text-2xl font-semibold tracking-tight md:text-3xl">
              One scan between every instruction and every action
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-muted md:text-base">
              Regex and heuristics, not model calls — the same input always produces the
              same verdict.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
