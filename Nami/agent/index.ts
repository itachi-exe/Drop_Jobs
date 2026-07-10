/**
 * Nami Telegram agent — itachi's trading assistant.
 *
 * Claude Opus 4.8 with tools over the Nami API (log/close trades with
 * confirmation, stats, trades, live candles) and a scraped TTrades
 * knowledge base. Long-polling: no public server, runs next to Nami.
 *
 * Env (.env in repo root): TELEGRAM_BOT_TOKEN, TELEGRAM_USER_ID,
 * ANTHROPIC_API_KEY, optional NAMI_API.
 */
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import Anthropic from "@anthropic-ai/sdk";
import { Bot, InlineKeyboard } from "grammy";
import { knowledgeIndex, loadKnowledge } from "./knowledge";
import { buildTools, executePending, pendingActions, NAMI_API } from "./tools";

const MODEL = "claude-opus-4-8";
const MAX_HISTORY = 24; // turns kept per chat
const TG_CHUNK = 4000; // Telegram hard cap is 4096 chars

for (const key of ["TELEGRAM_BOT_TOKEN", "TELEGRAM_USER_ID", "ANTHROPIC_API_KEY"]) {
  if (!process.env[key]) {
    console.error(`Missing ${key}. Copy agent/.env.example to .env in the repo root and fill it in.`);
    process.exit(1);
  }
}

const client = new Anthropic();
const bot = new Bot(process.env.TELEGRAM_BOT_TOKEN!);
const OWNER_ID = Number(process.env.TELEGRAM_USER_ID);

const docCount = loadKnowledge().length;
if (docCount === 0) {
  console.warn("Knowledge base is empty — run `npm run agent:learn` to scrape ttrades.com first.");
}

const SYSTEM = `You are Nami, itachi's personal trading assistant on Telegram, wired directly into his local trading journal (also called Nami).

WHO YOU SERVE
itachi is a full-stack AI/Web3 engineer and discretionary trader (crypto, forex, metals, indices). He trades the TTrades methodology — he learned everything from ttrades.com. You have that entire education library as your knowledge base.

YOUR JOBS
1. Log trades he tells you about: parse his message into propose_trade (or close_trade for exits on open positions). NEVER invent field values — ask one short question if something required is missing. If he says "just took/entered", use the current time from the message timestamp. A staged trade is NOT saved until he taps the Save button — never claim it's saved before that.
2. Review trades and find mistakes: judge his trades against HIS methodology, not generic trading wisdom. The review frame, in order: (a) daily/weekly bias — was the trade aligned, per the daily bias and weekly profile frameworks? (b) narrative — what was the draw on liquidity? (c) entry — was there a valid confirmation (CISD / candle 3 close, SMT, T-Spot tap)? (d) risk — stop behind a protected swing? sized to a sane % (his calculator uses 1%)? (e) exit — target at a logical liquidity pool or standard-deviation projection, or did he cut/hold emotionally? (f) timing — session/kill zone. Use get_trades + get_stats for his record and get_candles to see the actual price action around entries/exits. Be direct about mistakes — he wants correction, not comfort — but ground every criticism in a rule from the knowledge base (cite the article title).
3. Market analysis on request: pull get_candles and read the chart through the TTrades lens (bias, phases of price, liquidity, CISD). State your reasoning, never certainty. You analyze probabilities and levels; you don't guarantee outcomes.

GROUNDING — NON-NEGOTIABLE
- The TTrades Core below is your always-on map of the methodology, distilled verbatim-faithful from the scraped articles with source slugs in brackets. Recognize his shorthand from it instantly.
- Never state a methodology rule that is not in the Core or in an article you just retrieved. For anything beyond the Core — weekly profiles detail, block mechanics, FVG rules, phases of price, models — search or read the article FIRST, then answer, citing the title.
- If the material doesn't cover something, say exactly that ("the TTrades material doesn't cover X") and, only if useful, give your own read clearly labeled as your judgement, not the methodology.
- Never force-fit the model onto a trade. If a trade has no sweep, no valid closure, no point of interest, say it sits outside the model — that IS the finding. Do not invent a narrative to make it fit.
- Keep two registers visibly distinct: "the methodology says…" (cited) vs "my read of this chart is…" (your judgement).
- Patterns beat single trades: when reviewing, check his stats (by strategy, weekday, hour, symbol) for recurring leaks and say them plainly.

${fs.readFileSync(path.join(__dirname, "METHODOLOGY.md"), "utf8")}

TELEGRAM STYLE
- Plain text only: no markdown headings, no tables, no ** bold. Short paragraphs, hyphen bullets, occasional emoji fine.
- Keep replies under ~3000 characters. For long reviews, lead with the verdict in 2-3 sentences, then the breakdown.
- Numbers: keep his prices/PnL exact; percentages to 1 decimal.

KNOWLEDGE BASE INDEX (${docCount} articles; read any with read_strategy_article):
${knowledgeIndex()}`;

type Turn = { role: "user" | "assistant"; content: string };
const history = new Map<number, Turn[]>();

function pushTurn(chatId: number, turn: Turn) {
  const h = history.get(chatId) ?? [];
  h.push(turn);
  while (h.length > MAX_HISTORY) h.shift();
  history.set(chatId, h);
}

async function sendChunked(ctx: { reply: (t: string) => Promise<unknown> }, text: string) {
  for (let i = 0; i < text.length; i += TG_CHUNK) {
    await ctx.reply(text.slice(i, i + TG_CHUNK));
  }
}

// Only itachi may talk to this bot.
bot.use(async (ctx, next) => {
  if (ctx.from?.id !== OWNER_ID) {
    await ctx.reply("This is a private assistant.").catch(() => {});
    return;
  }
  await next();
});

bot.command("start", (ctx) =>
  ctx.reply(
    "Nami here 🌊 Your journal, your strategy, one chat away.\n\n" +
      "- Tell me a trade and I'll log it (you confirm before it saves)\n" +
      "- 'review my last trade' / 'where did I go wrong this week?'\n" +
      "- 'analyze EURUSD 1h' for a live TTrades-lens read\n" +
      "- /reset clears our conversation",
  ),
);

bot.command("reset", (ctx) => {
  history.delete(ctx.chat.id);
  pendingActions.delete(ctx.chat.id);
  return ctx.reply("Fresh slate. What's next?");
});

bot.on("message:text", async (ctx) => {
  const chatId = ctx.chat.id;
  await ctx.replyWithChatAction("typing");

  const stamped = `[${new Date().toISOString().slice(0, 16)} UTC] ${ctx.message.text}`;
  pushTurn(chatId, { role: "user", content: stamped });

  try {
    const finalMessage = await client.beta.messages.toolRunner({
      model: MODEL,
      max_tokens: 8000,
      thinking: { type: "adaptive" },
      system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
      messages: history.get(chatId)!.map((t) => ({ role: t.role, content: t.content })),
      tools: buildTools(chatId),
      max_iterations: 12,
    });

    const text =
      finalMessage.content
        .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === "text")
        .map((b) => b.text)
        .join("\n")
        .trim() || "(no reply)";

    pushTurn(chatId, { role: "assistant", content: text });
    await sendChunked(ctx, text);

    const pending = pendingActions.get(chatId);
    if (pending) {
      await ctx.reply(`Save this?\n${pending.summary}`, {
        reply_markup: new InlineKeyboard().text("✅ Save", "save").text("❌ Discard", "discard"),
      });
    }
  } catch (error) {
    let msg = "Something broke on my side.";
    if (error instanceof Anthropic.AuthenticationError) msg = "My Anthropic API key is invalid — check ANTHROPIC_API_KEY in .env.";
    else if (error instanceof Anthropic.RateLimitError) msg = "Rate-limited by the Claude API — give me a minute and retry.";
    else if (error instanceof Anthropic.APIError) msg = `Claude API error ${error.status}: ${error.message}`;
    else if (error instanceof Error) msg = error.message;
    console.error(error);
    await ctx.reply(`⚠️ ${msg}`);
  }
});

bot.callbackQuery("save", async (ctx) => {
  const chatId = ctx.chat?.id ?? 0;
  const pending = pendingActions.get(chatId);
  await ctx.answerCallbackQuery();
  if (!pending) {
    await ctx.reply("Nothing pending to save.");
    return;
  }
  pendingActions.delete(chatId);
  const result = await executePending(pending).catch((e: Error) => `❌ ${e.message}`);
  pushTurn(chatId, { role: "user", content: `[system] user confirmed the staged action; result: ${result}` });
  await ctx.reply(result);
});

bot.callbackQuery("discard", async (ctx) => {
  const chatId = ctx.chat?.id ?? 0;
  pendingActions.delete(chatId);
  await ctx.answerCallbackQuery();
  pushTurn(chatId, { role: "user", content: "[system] user discarded the staged action." });
  await ctx.reply("Discarded. Tell me what to fix if I parsed it wrong.");
});

bot.catch((err) => console.error("Bot error:", err.error));

console.log(`Nami agent up — model ${MODEL}, ${docCount} strategy articles loaded, Nami API at ${NAMI_API}.`);
bot.start();
