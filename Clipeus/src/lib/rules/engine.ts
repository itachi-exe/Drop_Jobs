import type { DetectionRule, Finding } from "@/types/scan";

export function runRuleEngine(content: string, rules: DetectionRule[]): Finding[] {
  const findings: Finding[] = [];

  for (const rule of rules) {
    for (const entry of rule.patterns) {
      let regex: RegExp;
      try {
        regex = new RegExp(entry.pattern, normalizeFlags(entry.flags));
      } catch {
        continue;
      }

      regex.lastIndex = 0;
      let match: RegExpExecArray | null;

      while ((match = regex.exec(content)) !== null) {
        const text = match[0];
        if (!text) break;

        findings.push({
          category: rule.category,
          ruleId: rule.id,
          ruleName: rule.name,
          text,
          reason: entry.reason,
          start: match.index,
          end: match.index + text.length,
          weight: entry.weight_override ?? rule.weight,
        });

        if (!regex.global || regex.lastIndex === match.index) {
          break;
        }
      }
    }
  }

  return findings;
}

function normalizeFlags(flags?: string): string {
  const set = new Set((flags ?? "i").split(""));
  set.add("g");
  set.add("i");
  return [...set].join("");
}
