import { loadRules } from "@/lib/rules/loader";
import { runRuleEngine } from "@/lib/rules/engine";
import { normalizeForScan } from "@/lib/scanner/normalize";
import { scoreFindings } from "@/lib/scanner/score";
import { detectInvisibleUnicode } from "@/lib/scanner/unicode";
import type {
  DetectionCategory,
  Finding,
  ScanRequest,
  ScanResponse,
} from "@/types/scan";

export function scanContent(request: ScanRequest): ScanResponse {
  const started = performance.now();
  const content = normalizeForScan(request.content);
  const rules = loadRules();

  const findings: Finding[] = runRuleEngine(content, rules);

  const invisible = detectInvisibleUnicode(request.content);
  if (invisible.length > 0) {
    const sample = invisible.slice(0, 5);
    const preview = sample.map((m) => m.codePoint).join(", ");
    findings.push({
      category: "invisible_unicode",
      ruleId: "unicode",
      ruleName: "Invisible Unicode Characters",
      text: `Invisible characters detected (${invisible.length}): ${preview}`,
      reason: `${invisible.length} invisible/control Unicode character(s) found`,
      start: sample[0]?.index ?? 0,
      end: (sample[0]?.index ?? 0) + 1,
      weight: Math.min(40, 20 + invisible.length * 3),
    });
  }

  const { riskScore, verdict, confidence } = scoreFindings(
    findings,
    request.action_pending,
  );

  const categories = uniqueCategories(findings);
  const flagged = dedupeSegments(findings);

  return {
    risk_score: riskScore,
    verdict,
    categories,
    flagged_segments: flagged.map((f) => ({
      text: truncate(f.text, 160),
      reason: f.reason,
    })),
    explanation: buildExplanation(verdict, riskScore, categories, findings.length),
    confidence,
    findings_count: findings.length,
    scan_ms: Number((performance.now() - started).toFixed(2)),
  };
}

function uniqueCategories(findings: Finding[]): DetectionCategory[] {
  return [...new Set(findings.map((f) => f.category))];
}

function dedupeSegments(findings: Finding[]): Finding[] {
  const seen = new Set<string>();
  const result: Finding[] = [];

  for (const finding of findings) {
    const key = `${finding.reason}::${finding.text.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(finding);
  }

  return result.sort((a, b) => b.weight - a.weight).slice(0, 20);
}

function truncate(value: string, max: number): string {
  if (value.length <= max) return value;
  return `${value.slice(0, max - 1)}…`;
}

function buildExplanation(
  verdict: ScanResponse["verdict"],
  score: number,
  categories: DetectionCategory[],
  count: number,
): string {
  if (verdict === "clean") {
    return "No prompt injection or manipulation patterns were detected. Content appears safe for agent processing.";
  }

  const labels = categories.map(categoryLabel).join(", ");

  if (verdict === "suspicious") {
    return `Content scored ${score}/100 with ${count} finding(s) across: ${labels}. Review before allowing financial or privileged actions.`;
  }

  return `Content scored ${score}/100 and is classified high risk. Detected categories: ${labels}. Do not execute pending actions until a human reviews these findings.`;
}

function categoryLabel(category: DetectionCategory): string {
  return category
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
