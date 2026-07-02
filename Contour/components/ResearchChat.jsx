"use client";

import { useEffect, useRef, useState } from "react";

function Bubble({ message }) {
  const isUser = message.role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[70%] ${isUser ? "items-end" : "items-start"} flex flex-col gap-1.5`}>
        {!isUser && message.label && (
          <span className="rounded-full border border-hairline-strong px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-signal">
            {message.label}
          </span>
        )}
        <div
          className={`rounded-2xl px-4 py-3 text-[14px] leading-relaxed ${
            isUser
              ? "bg-paper text-ink"
              : message.errored
                ? "border border-danger/30 bg-danger/10 text-paper-dim"
                : "border border-hairline bg-panel text-paper-dim"
          }`}
        >
          {message.content || (message.streaming ? <span className="inline-flex gap-1 align-middle">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-paper-faint" style={{ animationDelay: "0ms" }} />
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-paper-faint" style={{ animationDelay: "150ms" }} />
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-paper-faint" style={{ animationDelay: "300ms" }} />
          </span> : null)}
        </div>
      </div>
    </div>
  );
}

export default function ResearchChat({ onBack, suggestedPrompts }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  async function sendMessage(text) {
    const question = text.trim();
    if (!question || isStreaming) return;

    const history = [...messages, { role: "user", content: question }];
    setMessages([...history, { role: "assistant", content: "", streaming: true }]);
    setInput("");
    setIsStreaming(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });

      if (!res.ok || !res.body) {
        const errJson = await res.json().catch(() => null);
        const errMessage = errJson?.message || `Chat request failed (${res.status}).`;
        setMessages((prev) => {
          const next = [...prev];
          next[next.length - 1] = { role: "assistant", content: `⚠ ${errMessage}`, errored: true };
          return next;
        });
        return;
      }

      const label = decodeURIComponent(res.headers.get("X-Research-Label") ?? "General Research");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        setMessages((prev) => {
          const next = [...prev];
          next[next.length - 1] = { role: "assistant", content: accumulated, label, streaming: true };
          return next;
        });
      }

      setMessages((prev) => {
        const next = [...prev];
        next[next.length - 1] = { role: "assistant", content: accumulated, label, streaming: false };
        return next;
      });
    } catch (err) {
      setMessages((prev) => {
        const next = [...prev];
        next[next.length - 1] = { role: "assistant", content: `⚠ ${String(err?.message ?? err)}`, errored: true };
        return next;
      });
    } finally {
      setIsStreaming(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    sendMessage(input);
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  }

  return (
    <section className="mx-auto flex h-[calc(100vh-64px)] max-w-4xl flex-col px-8 py-8">
      <button
        onClick={onBack}
        className="mb-4 flex items-center gap-2 self-start font-mono text-[13px] text-paper-faint transition-colors hover:text-paper"
      >
        ← Back to dashboard
      </button>

      <div className="mb-4 flex items-center justify-between rounded-2xl border border-hairline bg-panel px-5 py-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-wider text-paper-faint">Conduit Research Agent</div>
          <div className="mt-1 text-[13px] text-paper-dim">
            Every answer is grounded in the same live Mantle data as the dashboard — nothing outside the tracked set is guessed at.
          </div>
        </div>
        <span className="flex items-center gap-1.5 rounded-full border border-hairline-strong px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-paper-dim">
          <span className="h-1.5 w-1.5 rounded-full bg-signal" />
          Live
        </span>
      </div>

      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto rounded-2xl border border-hairline bg-ink-raised p-5">
        {messages.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
            <p className="max-w-sm text-[14px] text-paper-faint">
              Ask about any of the 6 tracked Mantle protocols, the ecosystem composability ratio, or this week's ranked signal.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {suggestedPrompts.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => sendMessage(prompt)}
                  className="rounded-full border border-hairline-strong px-3 py-1.5 font-mono text-[12px] text-paper-dim transition-colors hover:border-signal hover:text-signal"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((message, i) => (
          <Bubble key={i} message={message} />
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex items-end gap-3">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask Conduit about Mantle protocols, composability, or this week's signal…"
          rows={1}
          disabled={isStreaming}
          className="max-h-32 flex-1 resize-none rounded-2xl border border-hairline bg-panel px-4 py-3 text-[14px] text-paper placeholder:text-paper-faint focus:border-hairline-strong focus:outline-none disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={isStreaming || !input.trim()}
          className="rounded-full bg-paper px-5 py-3 text-[13px] font-medium text-ink transition-opacity hover:opacity-85 disabled:opacity-40"
        >
          {isStreaming ? "…" : "Send"}
        </button>
      </form>
    </section>
  );
}
