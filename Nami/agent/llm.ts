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

/**
 * Force plain text for Telegram. DeepSeek ignores "no markdown" instructions,
 * so strip it deterministically — Telegram renders raw markdown as broken
 * characters. No-op on already-clean Claude output.
 */
export function toPlainText(s: string): string {
  return s
    .replace(/```[a-z]*\n?/gi, "") // code fences → keep content
    .replace(/^\s{0,3}#{1,6}\s+/gm, "") // # headings → drop the marks
    .replace(/\*\*(.+?)\*\*/gs, "$1") // **bold**
    .replace(/__(.+?)__/gs, "$1") // __bold__
    .replace(/`([^`]+)`/g, "$1") // `inline code`
    .replace(/^\s{0,3}[*+]\s+/gm, "- ") // *,+ bullets → -
    .replace(/^\s*\|.*\|\s*$/gm, (r) =>
      /^\s*\|[\s:|-]+\|\s*$/.test(r) ? "" : r.replace(/\s*\|\s*/g, "  ").trim(),
    ) // table rows → spaced; drop separator rows
    .replace(/^\s*[-*_]{3,}\s*$/gm, "") // horizontal rules
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 ($2)") // [text](url) → text (url)
    // itachi wants ZERO dashes in output. Do it without mangling numbers:
    .replace(/^[ \t]*[-–—]+[ \t]+/gm, "") // leading bullet dashes → clean line
    .replace(/(\d[\d,.]*)\s*[-–—]\s*(?=\d)/g, "$1 to ") // 64900-65000 → 64900 to 65000
    .replace(/\s*[–—]+\s*/g, ", ") // em/en dashes in prose → comma
    .replace(/(\w)-(\w)/g, "$1 $2") // short-term → short term
    .replace(/[-–—]+/g, "") // any remaining dashes → gone
    .replace(/ +([,.])/g, "$1") // tidy space-before-punctuation
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Hard ceiling on reply length. DeepSeek ignores "be brief" prompts, so cap it
 * deterministically — cut at the last sentence/line boundary under `max`.
 */
export function clampLength(s: string, max = 700): string {
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  const b = Math.max(cut.lastIndexOf(".\n"), cut.lastIndexOf(". "), cut.lastIndexOf("\n"), cut.lastIndexOf("? "), cut.lastIndexOf("! "));
  return (b > max * 0.4 ? cut.slice(0, b + 1) : cut).trim();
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
        max_tokens: 500,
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
  // Images require Claude — DeepSeek's API is text-only.
  const hasImage = history.some((t) => t.image);
  if (hasImage) {
    if (!process.env.ANTHROPIC_API_KEY) {
      throw new Error("Chart images need the Claude engine — add ANTHROPIC_API_KEY to .env.");
    }
    return { text: clampLength(toPlainText(await claudeTurn(system, history, tools))), engine: "claude" };
  }
  // DeepSeek is the main model; Claude is the availability fallback (if the
  // DeepSeek key/API fails). Output is markdown-stripped either way.
  if (process.env.DEEPSEEK_API_KEY) {
    try {
      return { text: clampLength(toPlainText(await deepseekTurn(system, history, tools))), engine: "deepseek" };
    } catch (e) {
      if (!process.env.ANTHROPIC_API_KEY) throw e;
      console.error(`DeepSeek failed (${e instanceof Error ? e.message : e}) — falling back to Claude`);
    }
  }
  return { text: clampLength(toPlainText(await claudeTurn(system, history, tools))), engine: "claude" };
}
