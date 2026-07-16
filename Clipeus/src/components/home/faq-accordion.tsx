import { Plus } from "lucide-react";

const faqs = [
  {
    q: "Does Clipeus block agent actions?",
    a: "No. It only analyzes content and returns a structured risk report. Blocking is left to the calling system.",
  },
  {
    q: "Why no LLMs for detection?",
    a: "Hackathon constraints and product philosophy demand explainability, speed, and determinism. Pattern rules deliver all three.",
  },
  {
    q: "How do I add a new detection?",
    a: "Create a JSON rule file in /rules with category, weight, and regex patterns. Restart or clear cache — no scanner code changes required.",
  },
  {
    q: "Is this production-ready?",
    a: "As an MVP gateway for pre-action inspection, yes. Treat it as a first line of defense, not the only control.",
  },
];

export function FaqAccordion() {
  return (
    <div className="space-y-3">
      {faqs.map((faq) => (
        <details
          key={faq.q}
          className="open:border-accent/40 group glass rounded-2xl p-6 transition-colors duration-300"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4">
            <span className="font-display text-base font-semibold tracking-tight">
              {faq.q}
            </span>
            <Plus className="h-4 w-4 shrink-0 text-accent transition-transform duration-200 group-open:rotate-45" />
          </summary>
          <p className="mt-3 text-sm leading-relaxed text-muted">{faq.a}</p>
        </details>
      ))}
    </div>
  );
}
