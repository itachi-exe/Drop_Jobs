import type { DetectionCategory } from "@/types/scan";
import { Reveal } from "@/components/shared/reveal";

// Kept in sync with the DetectionCategory union in src/types/scan.ts —
// these are the real 11 rule categories the scanner engine matches against.
const CATEGORIES: DetectionCategory[] = [
  "instruction_override",
  "hidden_directives",
  "invisible_unicode",
  "role_override",
  "prompt_injection",
  "system_prompt_extraction",
  "spoofed_authority",
  "urgency_manipulation",
  "contradictory_instructions",
  "financial_manipulation",
  "suspicious_delimiters",
];

function titleCase(slug: string) {
  return slug
    .split("_")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

function ChipRow({ hidden }: { hidden?: boolean }) {
  return (
    <ul
      className="flex shrink-0 items-center gap-3 pr-3"
      aria-hidden={hidden ? "true" : undefined}
    >
      {CATEGORIES.map((category) => (
        <li
          key={`${hidden ? "dup-" : ""}${category}`}
          className="glass border-accent/20 inline-flex items-center whitespace-nowrap rounded-full border px-4 py-2 text-sm text-foreground/90"
        >
          {titleCase(category)}
        </li>
      ))}
    </ul>
  );
}

export function RiskMarquee() {
  return (
    <section className="px-5 py-16 md:py-20">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="font-mono text-xs font-medium tracking-[0.18em] text-amber-300 uppercase">
            The attack surface
          </p>
          <h2 className="font-display mt-3 max-w-2xl text-2xl font-semibold tracking-tight md:text-3xl">
            Every agent-bound sentence is a decision it hasn&rsquo;t made yet
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted md:text-base">
            Task descriptions, scraped pages, tool output, and memory are all just text —
            and agents act on text. Wire in a payment, transfer, or trade and one
            overlooked sentence stops being a bug and starts being a loss. A black-box
            classifier can flag that sentence; it can&rsquo;t tell you why, and it can&rsquo;t
            be audited.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="risk-marquee relative mt-10 overflow-hidden">
            <div className="risk-marquee-track flex w-max">
              <ChipRow />
              <ChipRow hidden />
            </div>
          </div>
        </Reveal>
      </div>

      <style>{`
        .risk-marquee {
          mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
          -webkit-mask-image: linear-gradient(
            90deg,
            transparent,
            #000 8%,
            #000 92%,
            transparent
          );
        }
        @media (prefers-reduced-motion: no-preference) {
          .risk-marquee-track {
            animation: risk-marquee-scroll 36s linear infinite;
          }
          .risk-marquee:hover .risk-marquee-track {
            animation-play-state: paused;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .risk-marquee {
            mask-image: none;
            -webkit-mask-image: none;
          }
          .risk-marquee-track {
            flex-wrap: wrap;
            width: 100%;
            justify-content: center;
          }
          .risk-marquee-track ul[aria-hidden="true"] {
            display: none;
          }
        }
        @keyframes risk-marquee-scroll {
          to {
            transform: translateX(-50%);
          }
        }
      `}</style>
    </section>
  );
}
