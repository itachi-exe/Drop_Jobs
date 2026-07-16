import { RiskMarquee } from "@/components/home/risk-marquee";
import { CategoryGrid } from "@/components/home/category-grid";
import { Reveal } from "@/components/shared/reveal";
import { IntroBand } from "@/components/home/intro-band";
import { SolutionRows } from "@/components/home/solution-rows";
import { HowItWorks } from "@/components/home/how-it-works";
import { RedteamBand } from "@/components/home/redteam-band";
import { DecisionsCarousel } from "@/components/home/decisions-carousel";
import { ResourcesRow } from "@/components/home/resources-row";
import { CtaBand } from "@/components/home/cta-band";

export function HomeSections() {
  return (
    <>
      <RiskMarquee />

      <section id="categories" className="px-5 pb-16 md:pb-20">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <p className="text-xs font-medium tracking-[0.18em] text-accent uppercase">
              Detection categories
            </p>
            <h2 className="font-display mt-3 max-w-2xl text-2xl font-semibold tracking-tight md:text-3xl">
              Eleven families of manipulation, extendable by file
            </h2>
          </Reveal>
          <div className="mt-8">
            <CategoryGrid />
          </div>
        </div>
      </section>

      <IntroBand />
      <SolutionRows />
      <HowItWorks />
      <RedteamBand />
      <DecisionsCarousel />
      <ResourcesRow />
      <CtaBand />
    </>
  );
}
