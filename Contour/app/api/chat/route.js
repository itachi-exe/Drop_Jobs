import { getSnapshot } from "@/lib/snapshot";
import { rankSignals, computeComposability, computeNetFlow7d } from "@/lib/signals";
import {
  buildChatSystemPrompt,
  pickResearchLabel,
  createChatStream,
  runTool,
  isClaudeConfigured,
  formatClaudeError,
} from "@/lib/agent";

const MAX_HISTORY = 12;
const MAX_TOOL_ROUNDS = 4;

function jsonError(status, error, message) {
  return new Response(JSON.stringify({ error, message }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function describeTool(name, input) {
  switch (name) {
    case "get_ecosystem_snapshot":
      return "Pulling the freshest ecosystem snapshot…";
    case "get_protocol_detail":
      return `Fetching live TVL data for "${input?.slug ?? "protocol"}"…`;
    case "search_mantle_protocols":
      return `Searching Mantle protocols for "${input?.query ?? ""}"…`;
    case "get_mantle_chain_status":
      return "Checking the live Mantle chain status…";
    default:
      return `Running ${name}…`;
  }
}

// Claude reaches for em-dashes as a stylistic tic despite the system
// prompt's instruction not to. Unlike the brief endpoint (one whole
// response, cleaned in one pass — see cleanAgentText in lib/agent.js), this
// is a live token stream, so the fix has to be per-chunk. A single-character
// swap is safe to do per-chunk (no risk of splitting a multi-char pattern
// across chunk boundaries the way markdown stripping would be).
function stripDashesFromChunk(delta) {
  return delta.replace(/—|–/g, ",");
}

function collectSourcesFromToolResult(name, result, sources) {
  if (!result) return;
  if (result.url) sources.set(result.url, result.name ?? result.slug ?? result.url);
  if (Array.isArray(result.results)) {
    for (const r of result.results) {
      if (r.url) sources.set(r.url, r.name ?? r.slug ?? r.url);
    }
  }
}

export async function POST(request) {
  if (!isClaudeConfigured()) {
    return jsonError(503, "agent_not_configured", "ANTHROPIC_API_KEY is not set — the chat agent has no credentials.");
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonError(400, "bad_request", "Expected JSON body.");
  }

  const { messages } = body ?? {};
  if (!Array.isArray(messages) || messages.length === 0) {
    return jsonError(400, "bad_request", "messages[] is required.");
  }

  const trimmed = messages.slice(-MAX_HISTORY).map((m) => ({ role: m.role, content: m.content }));
  const lastUserMessage = [...trimmed].reverse().find((m) => m.role === "user");

  const snapshot = await getSnapshot();
  const signals = rankSignals(snapshot.protocols);
  const composability = computeComposability(snapshot.protocols);
  const netFlow = computeNetFlow7d(snapshot.protocols);

  const label = pickResearchLabel(lastUserMessage?.content, snapshot.protocols);
  const system = buildChatSystemPrompt({ ecosystem: snapshot.ecosystem, protocols: snapshot.protocols, signals, composability, netFlow });

  const encoder = new TextEncoder();
  let currentStream = null;

  const stream = new ReadableStream({
    async start(controller) {
      const enqueue = (text) => controller.enqueue(encoder.encode(text));
      const sources = new Map();
      let conversation = trimmed;

      try {
        for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
          currentStream = createChatStream({ system, messages: conversation });

          currentStream.on("text", (delta) => enqueue(stripDashesFromChunk(delta)));
          currentStream.on("contentBlock", (block) => {
            if (block.type === "server_tool_use" && block.name === "web_search") {
              enqueue(`\n\n🔍 Searching the web: "${block.input?.query ?? ""}"\n\n`);
            } else if (block.type === "web_search_tool_result" && Array.isArray(block.content)) {
              for (const result of block.content) {
                if (result.url) sources.set(result.url, result.title || result.url);
              }
            } else if (block.type === "tool_use") {
              enqueue(`\n\n🛠 ${describeTool(block.name, block.input)}\n\n`);
            }
          });

          const finalMessage = await currentStream.finalMessage();

          if (finalMessage.stop_reason !== "tool_use") {
            break;
          }

          const toolUseBlocks = finalMessage.content.filter((b) => b.type === "tool_use");
          if (toolUseBlocks.length === 0) break;

          conversation = [...conversation, { role: "assistant", content: finalMessage.content }];

          const toolResults = await Promise.all(
            toolUseBlocks.map(async (block) => {
              const result = await runTool(block.name, block.input);
              collectSourcesFromToolResult(block.name, result, sources);
              return { type: "tool_result", tool_use_id: block.id, content: JSON.stringify(result) };
            })
          );

          conversation = [...conversation, { role: "user", content: toolResults }];
        }

        if (sources.size > 0) {
          enqueue("\n\n**Sources:**\n");
          for (const [url, title] of sources) {
            enqueue(`- [${title}](${url})\n`);
          }
        }

        controller.close();
      } catch (err) {
        enqueue(`\n\n⚠ ${formatClaudeError(err)}`);
        controller.close();
      }
    },
    cancel() {
      currentStream?.abort();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Research-Label": encodeURIComponent(label),
      "X-Data-Source": snapshot.source,
    },
  });
}
