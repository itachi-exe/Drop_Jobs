// DeepSeek handles the high-frequency, low-complexity brief generation
// (ecosystem/signal/asset summaries in lib/agent.js) — no tool use, no
// search, just "turn these real numbers into a sentence." Claude stays on
// the research chat, which genuinely needs real tool-calling and
// Anthropic's hosted web_search tool. Splitting this way keeps the
// frequent, low-stakes calls ~20x cheaper without touching the one place
// that actually needs a stronger, tool-capable model.
//
// Model names: deepseek-chat/deepseek-reasoner are legacy aliases being
// deprecated 2026-07-24 — using the real current names directly.

const DEEPSEEK_URL = "https://api.deepseek.com/chat/completions";
const MODEL = "deepseek-v4-flash";

function getApiKey() {
  return process.env.DEEPSEEK_API_KEY || null;
}

export function isDeepSeekConfigured() {
  return Boolean(getApiKey());
}

export async function callDeepSeek({ system, prompt }) {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw Object.assign(new Error("DEEPSEEK_API_KEY not configured"), { code: "NO_LLM_KEY" });
  }

  const res = await fetch(DEEPSEEK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: "system", content: system },
        { role: "user", content: prompt },
      ],
      max_tokens: 500,
      // Briefs are short, structured summaries of numbers already computed
      // upstream — no multi-step reasoning needed, so skip thinking mode's
      // extra latency and token cost.
      thinking: { type: "disabled" },
    }),
    signal: AbortSignal.timeout(15000),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw Object.assign(new Error(`DeepSeek API request failed (${res.status}): ${detail}`), { status: res.status });
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content ?? "";
  return text.trim();
}

export function formatDeepSeekError(err) {
  const reason = err?.message ?? String(err);
  if (err?.status === 401 || /authentication|invalid api key/i.test(reason)) {
    return "Agent call failed: invalid or missing DEEPSEEK_API_KEY.";
  }
  if (err?.status === 429) {
    return "Agent call failed: rate limited by DeepSeek — try again shortly.";
  }
  return `Agent call failed: ${reason}`;
}
