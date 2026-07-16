import fs from "fs";
import path from "path";
import type { DetectionRule } from "@/types/scan";

let cachedRules: DetectionRule[] | null = null;

function rulesDirectory(): string {
  return path.join(process.cwd(), "rules");
}

export function loadRules(force = false): DetectionRule[] {
  if (cachedRules && !force) return cachedRules;

  const dir = rulesDirectory();
  if (!fs.existsSync(dir)) {
    cachedRules = [];
    return cachedRules;
  }

  const files = fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".json"))
    .sort();

  const rules: DetectionRule[] = [];

  for (const file of files) {
    const raw = fs.readFileSync(path.join(dir, file), "utf8");
    const parsed = JSON.parse(raw) as DetectionRule;

    if (!parsed.id || !parsed.category || !Array.isArray(parsed.patterns)) {
      continue;
    }

    rules.push(parsed);
  }

  cachedRules = rules;
  return rules;
}

export function clearRuleCache(): void {
  cachedRules = null;
}
