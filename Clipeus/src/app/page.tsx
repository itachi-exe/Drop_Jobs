import type { Metadata } from "next";
import { WsNav } from "@/components/wardstone/ws-nav";
import { WsHero } from "@/components/wardstone/ws-hero";
import { WsRisks } from "@/components/wardstone/ws-risks";
import { WsIntro } from "@/components/wardstone/ws-intro";
import { WsSolutions } from "@/components/wardstone/ws-solutions";
import { WsEnterprise } from "@/components/wardstone/ws-enterprise";
import { WsRedteam } from "@/components/wardstone/ws-redteam";
import { WsTestimonials } from "@/components/wardstone/ws-testimonials";
import { WsResources } from "@/components/wardstone/ws-resources";
import { WsFinale } from "@/components/wardstone/ws-finale";
import { WsFooter } from "@/components/wardstone/ws-footer";
import { WsReveal } from "@/components/wardstone/ws-reveal";
import "./wardstone.css";

export const metadata: Metadata = {
  title: { absolute: "Clipeus — Scan every prompt before money moves" },
  description:
    "Clipeus is a deterministic, rule-based security gateway that scans AI-agent input for prompt injection before financial actions execute. Built for the OKX.AI Genesis hackathon.",
};

export default function HomePage() {
  return (
    <div className="ws">
      <a className="skip-link" href="#main">Skip to content</a>

      <header>
        <WsNav />
      </header>

      <main id="main">
        <WsHero />

        <div className="curve curve-hero" aria-hidden="true">
          <svg viewBox="0 0 1440 130" preserveAspectRatio="none"><path d="M0 130 L0 118 C420 16 1020 16 1440 118 L1440 130 Z" fill="#FFFFFF" /></svg>
        </div>

        <WsRisks />
        <WsIntro />
        <WsSolutions />

        <div className="curve curve-ink" aria-hidden="true">
          <svg viewBox="0 0 1440 130" preserveAspectRatio="none"><path d="M0 130 L0 118 C420 16 1020 16 1440 118 L1440 130 Z" fill="#F1EEFB" /></svg>
        </div>

        <WsEnterprise />
        <WsRedteam />
        <WsTestimonials />
        <WsResources />
        <WsFinale />
      </main>

      <WsFooter />
      <WsReveal />
    </div>
  );
}
