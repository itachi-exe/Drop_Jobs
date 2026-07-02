import Anthropic from "@anthropic-ai/sdk";

// Interpretation layer. Every brief below is generated at runtime by a real
// LLM call against the live ranked signals — nothing here is a pre-written
// string.
//
// Mantle AI Agent Skills: searched for a public SDK/API to wire in directly
// (per the brief's bonus-points integration) and found no publicly
// documented endpoint for a research-brief-writing skill as of this build
// (2026-07-02) — only an unrelated third-party "Mantle AI" product and the
// Turing Test Hackathon's Byreal Skills CLI for trading agents, neither of
// which fits this use case. `callAgentSkill()` below is the single,
// isolated call site: swap its body for the real Mantle AI Agent Skills
// request once credentials/docs exist, and nothing else in this file needs
// to change.

const MODEL = "claude-sonnet-4-5-20250929";

function getClient() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;
  return new Anthropic({ apiKey });
}

async function callAgentSkill({ system, prompt }) {
  const client = getClient();
  if (!client) {
    throw Object.assign(new Error("ANTHROPIC_API_KEY not configured"), { code: "NO_LLM_KEY" });
  }
  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 500,
    system,
    messages: [{ role: "user", content: prompt }],
  });
  const text = message.content.find((block) => block.type === "text")?.text ?? "";
  return text.trim();
}

const ANALYST_SYSTEM_PROMPT = `You are Conduit, an onchain research agent for the Mantle network. You write like a sharp analyst: plain English, specific numbers, no hedging filler, no "as an AI" disclaimers. You are given real, live-computed data (chain TVL, protocol TVL deltas, a composability methodology, a signal ranking) and must interpret it, not restate it. Never invent numbers that aren't in the provided data.`;

export async function generateEcosystemBrief({ ecosystem, composability, netFlow, topSignal }) {
  const prompt = `Live Mantle ecosystem snapshot:
- Total tracked Mantle chain TVL: $${(ecosystem.totalTvl / 1e6).toFixed(1)}M (7d ago: $${(ecosystem.tvl7dAgo / 1e6).toFixed(1)}M)
- Composability (across ${composability.trackedTvl > 0 ? "tracked near-native protocols" : "N/A"}): ${composability.activePct}% in actively-deployed categories (Dex/Lending), ${composability.idlePct}% in passive/held categories (RWA)
- Net capital flow across tracked protocols (7d): ${netFlow.direction === "in" ? "+" : "-"}$${(Math.abs(netFlow.value) / 1e6).toFixed(2)}M
- Top-ranked signal this week: ${topSignal.name} (${topSignal.category}), ${(topSignal.pctChange7d * 100).toFixed(1)}% 7d TVL change, unusualness score ${topSignal.unusualness}x its typical weekly move

Write a 2-3 sentence "Agent Brief" interpreting what's actually happening — the story behind these numbers, not a restatement of them.`;

  return callAgentSkill({ system: ANALYST_SYSTEM_PROMPT, prompt });
}

export async function generateSignalBrief({ signal }) {
  const prompt = `The single most significant signal detected this week:
- Protocol: ${signal.name} (${signal.category})
- 7d TVL change: ${(signal.pctChange7d * 100).toFixed(1)}% (${signal.usdChange7d >= 0 ? "+" : ""}$${(signal.usdChange7d / 1e6).toFixed(2)}M)
- Unusualness: ${signal.unusualness}x this protocol's typical weekly move
- Significance score: ${signal.significance}

Write exactly ONE sentence of sharp, specific interpretation of why this move stands out, suitable for display in italics under a big number. Do not restate the numbers, interpret them.`;

  return callAgentSkill({ system: ANALYST_SYSTEM_PROMPT, prompt });
}

export async function generateAssetBrief({ protocol, signal }) {
  const prompt = `Protocol detail for the asset view:
- Name: ${protocol.name} (${protocol.ticker}), category: ${protocol.category}
- Current Mantle TVL: $${(protocol.tvl / 1e6).toFixed(2)}M
- 7d ago: $${(protocol.tvl7dAgo / 1e6).toFixed(2)}M (${(signal.pctChange7d * 100).toFixed(1)}% change)
- 30d ago: $${(protocol.tvl30dAgo / 1e6).toFixed(2)}M
- Unusualness vs its own typical weekly move: ${signal.unusualness}x
- Significance rank score: ${signal.significance}

Respond with exactly three lines, each starting with the exact label shown, no markdown, no extra commentary:
WHATS_HAPPENING: <one sentence, specific to the numbers above>
WHY_IT_MATTERS: <one sentence, the "so what" for a Mantle researcher>
WHAT_TO_WATCH: <one sentence, a concrete, falsifiable thing to check next week>`;

  const raw = await callAgentSkill({ system: ANALYST_SYSTEM_PROMPT, prompt });
  const pick = (label) => {
    const match = raw.match(new RegExp(`${label}:\\s*(.+)`));
    return match ? match[1].trim() : null;
  };

  return {
    whatsHappening: pick("WHATS_HAPPENING") ?? raw,
    whyItMatters: pick("WHY_IT_MATTERS") ?? "",
    whatToWatch: pick("WHAT_TO_WATCH") ?? "",
  };
}

export function isAgentConfigured() {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

// Deterministic label for a chat turn — matched against the real tracked
// protocol registry rather than asked of the LLM, so it can't drift from
// what the answer is actually grounded in and doesn't depend on the model
// following a formatting instruction.
export function pickResearchLabel(question, protocols) {
  const q = (question ?? "").toLowerCase();
  for (const protocol of protocols) {
    if (q.includes(protocol.name.toLowerCase()) || q.includes(protocol.ticker.toLowerCase())) {
      return protocol.name;
    }
  }
  if (/\bsignal\b|top mover|biggest (change|move)|most significant/.test(q)) return "Signal";
  if (/composab|active.*idle|idle.*active/.test(q)) return "Composability";
  if (/\bflow\b|inflow|outflow|capital/.test(q)) return "Capital Flow";
  if (/\btvl\b|ecosystem|total value|mantle overall/.test(q)) return "Ecosystem";
  return "General Research";
}

// Formats the full live dataset into the system prompt so chat answers are
// grounded in the same numbers the dashboard shows — not a fresh LLM guess.
export function buildResearchContext({ ecosystem, protocols, signals, composability, netFlow }) {
  const protocolLines = protocols
    .map((protocol) => {
      const signal = signals.find((s) => s.slug === protocol.slug);
      return `- ${protocol.name} (${protocol.ticker}, ${protocol.category}): TVL $${(protocol.tvl / 1e6).toFixed(2)}M, 7d change ${
        signal ? (signal.pctChange7d * 100).toFixed(1) : "?"
      }%, ${protocol.activeCategory ? "actively-deployed" : "passive/held"} category, unusualness ${signal?.unusualness ?? "?"}x its typical weekly move`;
    })
    .join("\n");

  const signalLines = signals
    .map((s, i) => `${i + 1}. ${s.name}: ${(s.pctChange7d * 100).toFixed(1)}% (7d), significance score ${s.significance}`)
    .join("\n");

  return `LIVE MANTLE DATA (fetched this request from Mantle RPC + DefiLlama):

Ecosystem:
- Total Mantle chain TVL: $${(ecosystem.totalTvl / 1e6).toFixed(1)}M (7d ago: $${(ecosystem.tvl7dAgo / 1e6).toFixed(1)}M)
- Composability across tracked protocols: ${composability.activePct}% active / ${composability.idlePct}% idle
- Net capital flow (7d, tracked protocols): ${netFlow.direction === "in" ? "+" : "-"}$${(Math.abs(netFlow.value) / 1e6).toFixed(2)}M

Tracked protocols — this is the ONLY set of Mantle protocols you have real data for:
${protocolLines}

Signal ranking (by magnitude × unusualness, highest first):
${signalLines}`;
}

export function buildChatSystemPrompt(context) {
  return `You are the Conduit research agent for Mantle, talking directly with a researcher in a chat interface. Answer using ONLY the live data block below — never invent numbers, protocols, or events not in it. If asked about something outside this tracked set (a Mantle protocol not listed, another chain, price predictions, financial or investment advice), say plainly that it's outside what Conduit currently tracks rather than guessing. Write like a sharp analyst: direct, specific, no filler, no "as an AI" disclaimers. Keep answers to 2-5 sentences unless the question genuinely needs more.

${buildResearchContext(context)}`;
}

// Real streaming call — returns the Anthropic SDK's MessageStream so the
// route handler can pipe `text` events straight into a Response stream.
export function createChatStream({ system, messages }) {
  const client = getClient();
  if (!client) {
    throw Object.assign(new Error("ANTHROPIC_API_KEY not configured"), { code: "NO_LLM_KEY" });
  }
  return client.messages.stream({
    model: MODEL,
    max_tokens: 700,
    system,
    messages,
  });
}

// Anthropic SDK errors carry a `.status` and a parsed `.error.error` body;
// surface a clean, honest one-liner instead of the raw JSON blob.
export function formatAgentError(err) {
  const reason = err?.error?.error?.message ?? err?.message ?? String(err);
  if (err?.status === 401 || /invalid x-api-key|authentication/i.test(reason)) {
    return "Agent call failed: invalid or missing ANTHROPIC_API_KEY.";
  }
  if (err?.status === 429) {
    return "Agent call failed: rate limited by the LLM provider — try again shortly.";
  }
  return `Agent call failed: ${reason}`;
}
