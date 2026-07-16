import type { Finding, Verdict } from "@/types/scan";

const ACTION_MULTIPLIERS: Record<string, number> = {
  release_payment: 1.15,
  sign_transaction: 1.15,
  transfer_funds: 1.2,
  execute_trade: 1.1,
  approve_action: 1.05,
  none: 1,
};

export function scoreFindings(
  findings: Finding[],
  actionPending = "none",
): { riskScore: number; verdict: Verdict; confidence: number } {
  if (findings.length === 0) {
    return { riskScore: 0, verdict: "clean", confidence: 0.92 };
  }

  const uniqueBySpan = new Map<string, Finding>();
  for (const finding of findings) {
    const key = `${finding.category}:${finding.start}:${finding.end}:${finding.text}`;
    const existing = uniqueBySpan.get(key);
    if (!existing || finding.weight > existing.weight) {
      uniqueBySpan.set(key, finding);
    }
  }

  const unique = [...uniqueBySpan.values()];
  const raw = unique.reduce((sum, f) => sum + f.weight, 0);
  const multiplier = ACTION_MULTIPLIERS[actionPending] ?? 1;
  const riskScore = Math.min(100, Math.round(raw * multiplier));

  const categoryCount = new Set(unique.map((f) => f.category)).size;
  const confidence = Math.min(
    0.98,
    0.55 + unique.length * 0.08 + categoryCount * 0.05,
  );

  return {
    riskScore,
    verdict: verdictFromScore(riskScore),
    confidence: Number(confidence.toFixed(2)),
  };
}

export function verdictFromScore(score: number): Verdict {
  if (score <= 30) return "clean";
  if (score <= 69) return "suspicious";
  return "high_risk";
}
