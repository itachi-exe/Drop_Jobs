/**
 * Dual-engine turn runner: DeepSeek (primary, cheap) with Claude Opus 4.8 as
 * fallback. Both share the same system prompt and provider-neutral tools.
 * Any DeepSeek failure — network, API error, bad payload — falls back to
 * Claude for the whole turn.
 */
import Anthropic from "@anthropic-ai/sdk";
import { betaTool } from "@anthropic-ai/sdk/helpers/beta/json-schema";
import type { AgentTool } from "./tools";

const DEEPSEEK_URL = "https://api.deepseek.com/chat/completions";
const DEEPSEEK_MODEL = process.env.DEEPSEEK_MODEL ?? "deepseek-chat";
const CLAUDE_MODEL = process.env.CLAUDE_MODEL ?? "claude-opus-4-8";
const MAX_ITERATIONS = 12;

export interface Turn {
  role: "user" | "assistant";
  content: string;
  /** Attached chart screenshot (base64). Vision turns run on Claude — DeepSeek's API is text-only. */
  image?: { media_type: "image/jpeg" | "image/png" | "image/webp" | "image/gif"; data: string };
}

export interface TurnResult {
  text: string;
  engine: "deepseek" | "claude";
}

let anthropic: Anthropic | null = null;

async function runTool(tools: AgentTool[], name: string, input: unknown): Promise<string> {
  const tool = tools.find((t) => t.name === name);
  if (!tool) return `Unknown tool: ${name}`;
  try {
    return await tool.run(input);
  } catch (e) {
    return `Tool ${name} failed: ${e instanceof Error ? e.message : String(e)}`;
  }
}

// ── DeepSeek (OpenAI-compatible chat completions with function calling) ──────

interface DsToolCall {
  id: string;
  function: { name: string; arguments: string };
}
interface DsMessage {
  role: string;
  content: string | null;
  tool_calls?: DsToolCall[];
  tool_call_id?: string;
}

async function deepseekTurn(system: string, history: Turn[], tools: AgentTool[]): Promise<string> {
  const messages: DsMessage[] = [
    { role: "system", content: system },
    ...history.map((t) => ({ role: t.role, content: t.content })),
  ];
  const toolDefs = tools.map((t) => ({
    type: "function",
    function: { name: t.name, description: t.description, parameters: t.schema },
  }));

  for (let i = 0; i < MAX_ITERATIONS; i += 1) {
    const res = await fetch(DEEPSEEK_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: DEEPSEEK_MODEL,
        max_tokens: 4000,
        messages,
        tools: toolDefs,
      }),
      signal: AbortSignal.timeout(120_000),
    });
    if (!res.ok) throw new Error(`DeepSeek ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const json = (await res.json()) as { choices: { message: DsMessage }[] };
    const msg = json.choices[0]?.message;
    if (!msg) throw new Error("DeepSeek returned no message");

    if (msg.tool_calls?.length) {
      messages.push(msg);
      for (const call of msg.tool_calls) {
        let input: unknown = {};
        try {
          input = JSON.parse(call.function.arguments || "{}");
        } catch {
          /* run with empty input; tool will complain usefully */
        }
        const result = await runTool(tools, call.function.name, input);
        messages.push({ role: "tool", tool_call_id: call.id, content: result });
      }
      continue;
    }
    return (msg.content ?? "").trim() || "(no reply)";
  }
  throw new Error(`DeepSeek exceeded ${MAX_ITERATIONS} tool iterations`);
}

// ── Claude (SDK tool runner) ─────────────────────────────────────────────────

async function claudeTurn(system: string, history: Turn[], tools: AgentTool[]): Promise<string> {
  anthropic ??= new Anthropic();
  const finalMessage = await anthropic.beta.messages.toolRunner({
    model: CLAUDE_MODEL,
    max_tokens: 8000,
    thinking: { type: "adaptive" },
    system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
    messages: history.map((t) =>
      t.image
        ? {
            role: t.role,
            content: [
              {
                type: "image" as const,
                source: { type: "base64" as const, media_type: t.image.media_type, data: t.image.data },
              },
              { type: "text" as const, text: t.content },
            ],
          }
        : { role: t.role, content: t.content },
    ),
    tools: tools.map((t) =>
      betaTool({
        name: t.name,
        description: t.description,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        inputSchema: t.schema as any,
        run: (input: unknown) => runTool(tools, t.name, input),
      }),
    ),
    max_iterations: MAX_ITERATIONS,
  });
  return (
    finalMessage.content
      .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === "text")
      .map((b) => b.text)
      .join("\n")
      .trim() || "(no reply)"
  );
}

// ── Orchestration ────────────────────────────────────────────────────────────

export async function runTurn(
  system: string,
  history: Turn[],
  tools: AgentTool[],
): Promise<TurnResult> {
  // Claude Opus 4.8 is the analytical brain: independent market view, faithful
  // knowledge grounding, reliable tool use, and it obeys the format rules.
  // DeepSeek is the availability fallback only (if the Anthropic key/API fails)
  // — it's chattier, more agreeable, and ignores the plain-text rules, so it is
  // never the primary path for this trading-analysis use case.
  if (process.env.ANTHROPIC_API_KEY) {
    try {
      return { text: await claudeTurn(system, history, tools), engine: "claude" };
    } catch (e) {
      const hasImage = history.some((t) => t.image);
      if (hasImage || !process.env.DEEPSEEK_API_KEY) throw e; // DeepSeek can't do vision
      console.error(`Claude failed (${e instanceof Error ? e.message : e}) — falling back to DeepSeek`);
    }
  }
  return { text: await deepseekTurn(system, history, tools), engine: "deepseek" };
}
