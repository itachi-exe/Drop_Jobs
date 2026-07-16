import { loadRules } from "@/lib/rules/loader";
import type { DetectionCategory } from "@/types/scan";

function categoryLabel(category: DetectionCategory): string {
  return category
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function ChipRow({ chips, hidden }: { chips: string[]; hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden ? "true" : undefined}>
      {chips.map((chip) => (
        <li key={chip} className="chip">
          {chip}
        </li>
      ))}
    </ul>
  );
}

export function WsRisks() {
  const chips = [...new Set(loadRules().map((r) => r.category))].map(categoryLabel);

  return (
    <section className="risks" id="risks" aria-labelledby="risks-title">
      <div className="wrap">
        <p className="eyebrow" data-reveal="">The attack surface</p>
        <h2 className="h2" id="risks-title" data-reveal="">One injected sentence can empty a wallet</h2>
        <p className="risks-body" data-reveal="">
          Task descriptions, scraped pages, tool output, and agent memory can all carry
          hidden instructions. When your agent holds keys, a missed injection becomes a
          signed transfer. <a href="/architecture">See how the scanner works</a>.
        </p>
      </div>
      <div className="marquee" data-reveal="">
        <div className="marquee-track">
          <ChipRow chips={chips} />
          <ChipRow chips={chips} hidden />
        </div>
      </div>
    </section>
  );
}
