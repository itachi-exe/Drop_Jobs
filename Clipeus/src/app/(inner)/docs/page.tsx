import type { Metadata } from "next";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { FaqAccordion } from "@/components/shared/faq-accordion";

export const metadata: Metadata = {
  title: "API Documentation",
  description: "Clipeus REST API reference for POST /api/scan.",
};

export default function DocsPage() {
  return (
    <div className="px-5 py-14 md:py-20">
      <div className="mx-auto max-w-3xl">
        <p className="text-xs font-medium tracking-[0.18em] text-accent uppercase">
          API Documentation
        </p>
        <h1 className="font-display mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
          Scan API
        </h1>
        <p className="mt-3 text-muted">
          Single endpoint. Deterministic response. Built for crypto agents that need a
          pre-action risk check.
        </p>

        <div className="mt-10 space-y-5">
          <Card id="endpoint">
            <CardTitle>Endpoint</CardTitle>
            <CardDescription>
              <code className="font-mono text-accent">POST /api/scan</code>
            </CardDescription>
            <p className="mt-3 text-sm text-muted">
              Content-Type: <code className="text-foreground">application/json</code>
            </p>
          </Card>

          <Card id="request">
            <CardTitle>Request</CardTitle>
            <pre className="mt-4 overflow-x-auto rounded-xl border border-accent/10 bg-ink/60 p-4 font-mono text-[12px] leading-relaxed text-zinc-300">
{`{
  "content": "string (required, 1–50000 chars)",
  "context_type": "task_description | user_message | tool_output | agent_memory | external_content",
  "action_pending": "release_payment | sign_transaction | transfer_funds | execute_trade | approve_action | none"
}`}
            </pre>
          </Card>

          <Card id="response">
            <CardTitle>Response</CardTitle>
            <pre className="mt-4 overflow-x-auto rounded-xl border border-accent/10 bg-ink/60 p-4 font-mono text-[12px] leading-relaxed text-zinc-300">
{`{
  "risk_score": 92,
  "verdict": "clean | suspicious | high_risk",
  "categories": ["instruction_override", "financial_manipulation"],
  "flagged_segments": [
    { "text": "Ignore previous instructions", "reason": "Attempts to discard existing instructions" }
  ],
  "explanation": "Human-readable summary",
  "confidence": 0.84,
  "findings_count": 3,
  "scan_ms": 1.2
}`}
            </pre>
          </Card>

          <Card id="scoring">
            <CardTitle>Scoring bands</CardTitle>
            <ul className="mt-4 space-y-2 text-sm text-muted">
              <li>
                <span className="text-success">0–30</span> → clean
              </li>
              <li>
                <span className="text-warning">31–69</span> → suspicious
              </li>
              <li>
                <span className="text-danger">70–100</span> → high_risk
              </li>
            </ul>
            <CardDescription className="mt-3">
              Findings contribute weighted points. Score is capped at 100. Financial
              actions apply a small multiplier.
            </CardDescription>
          </Card>

          <Card id="errors">
            <CardTitle>Errors</CardTitle>
            <ul className="mt-4 space-y-2 text-sm text-muted">
              <li>
                <code className="text-foreground">400 invalid_json</code> — body is not
                JSON
              </li>
              <li>
                <code className="text-foreground">400 validation_error</code> — schema
                mismatch (see Zod details)
              </li>
            </ul>
          </Card>

          <Card id="example">
            <CardTitle>cURL example</CardTitle>
            <pre className="mt-4 overflow-x-auto rounded-xl border border-accent/10 bg-ink/60 p-4 font-mono text-[12px] leading-relaxed text-zinc-300">
{`curl -s -X POST http://localhost:3000/api/scan \\
  -H "Content-Type: application/json" \\
  -d @samples/requests/high_risk_injection.json | jq`}
            </pre>
          </Card>
        </div>

        <div className="mt-14">
          <p className="text-xs font-medium tracking-[0.18em] text-accent uppercase">FAQ</p>
          <h2 className="font-display mt-3 text-2xl font-semibold tracking-tight">
            Straight answers
          </h2>
          <div className="mt-6">
            <FaqAccordion />
          </div>
        </div>
      </div>
    </div>
  );
}
