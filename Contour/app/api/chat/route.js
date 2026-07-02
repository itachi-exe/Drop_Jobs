import { getSnapshot } from "@/lib/snapshot";
import { rankSignals, computeComposability, computeNetFlow7d } from "@/lib/signals";
import {
  buildChatSystemPrompt,
  pickResearchLabel,
  createChatStream,
  isAgentConfigured,
  formatAgentError,
} from "@/lib/agent";

const MAX_HISTORY = 12;

function jsonError(status, error, message) {
  return new Response(JSON.stringify({ error, message }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export async function POST(request) {
  if (!isAgentConfigured()) {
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

  let anthropicStream;
  try {
    anthropicStream = createChatStream({ system, messages: trimmed });
  } catch (err) {
    return jsonError(502, "agent_call_failed", formatAgentError(err));
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      let closed = false;
      const close = () => {
        if (closed) return;
        closed = true;
        controller.close();
      };

      anthropicStream.on("text", (delta) => {
        controller.enqueue(encoder.encode(delta));
      });
      anthropicStream.on("end", close);
      anthropicStream.on("error", (err) => {
        controller.enqueue(encoder.encode(`\n\n⚠ ${formatAgentError(err)}`));
        close();
      });
    },
    cancel() {
      anthropicStream.abort();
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
