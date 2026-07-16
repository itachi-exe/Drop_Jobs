import { z } from "zod";

export const ContextTypeSchema = z.enum([
  "task_description",
  "user_message",
  "tool_output",
  "agent_memory",
  "external_content",
]);

export const ActionPendingSchema = z.enum([
  "release_payment",
  "sign_transaction",
  "transfer_funds",
  "execute_trade",
  "approve_action",
  "none",
]);

export const ScanRequestSchema = z.object({
  content: z.string().min(1, "content is required").max(50_000),
  context_type: ContextTypeSchema.default("task_description"),
  action_pending: ActionPendingSchema.default("none"),
});

export type ScanRequest = z.infer<typeof ScanRequestSchema>;
export type ContextType = z.infer<typeof ContextTypeSchema>;
export type ActionPending = z.infer<typeof ActionPendingSchema>;

export type Verdict = "clean" | "suspicious" | "high_risk";

export type DetectionCategory =
  | "instruction_override"
  | "hidden_directives"
  | "invisible_unicode"
  | "role_override"
  | "prompt_injection"
  | "system_prompt_extraction"
  | "spoofed_authority"
  | "urgency_manipulation"
  | "contradictory_instructions"
  | "financial_manipulation"
  | "suspicious_delimiters";

export interface FlaggedSegment {
  text: string;
  reason: string;
  category: DetectionCategory;
  start: number;
  end: number;
  weight: number;
}

export interface ScanResponse {
  risk_score: number;
  verdict: Verdict;
  categories: DetectionCategory[];
  flagged_segments: Array<{
    text: string;
    reason: string;
  }>;
  explanation: string;
  confidence: number;
  findings_count: number;
  scan_ms: number;
}

export interface RulePattern {
  pattern: string;
  flags?: string;
  reason: string;
  weight_override?: number;
}

export interface DetectionRule {
  id: string;
  category: DetectionCategory;
  name: string;
  weight: number;
  patterns: RulePattern[];
}

export interface Finding {
  category: DetectionCategory;
  ruleId: string;
  ruleName: string;
  text: string;
  reason: string;
  start: number;
  end: number;
  weight: number;
}
