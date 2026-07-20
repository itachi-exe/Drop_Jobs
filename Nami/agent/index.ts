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
import { config as loadEnv } from "dotenv";
// The repo .env is the agent's source of truth — override any stale
// ANTHROPIC_API_KEY / tokens inherited from the parent shell.
loadEnv({ override: true });
import dns from "node:dns";
import fs from "node:fs";
import path from "node:path";

// This box resolves AAAA records but has no IPv6 route — Node's fetch (undici)
// tries IPv6 first and ETIMEDOUTs on api.telegram.org / api.anthropic.com.
dns.setDefaultResultOrder("ipv4first");
import { Bot, InlineKeyboard } from "grammy";
import { knowledgeIndex, loadKnowledge } from "./knowledge";
import { runTurn, toPlainText, type Turn } from "./llm";
import { scanOnce, startScanner } from "./scanner";
import { buildTools, executePending, pendingActions, NAMI_API } from "./tools";

const MAX_HISTORY = 24; // turns kept per chat
const TG_CHUNK = 4000; // Telegram hard cap is 4096 chars

for (const key of ["TELEGRAM_BOT_TOKEN", "TELEGRAM_USER_ID"]) {
  if (!process.env[key]) {
    console.error(`Missing ${key}. Copy agent/.env.example to .env in the repo root and fill it in.`);
    process.exit(1);
  }
}
if (!process.env.DEEPSEEK_API_KEY && !process.env.ANTHROPIC_API_KEY) {
  console.error("Need DEEPSEEK_API_KEY and/or ANTHROPIC_API_KEY in .env.");
  process.exit(1);
}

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

INDEPENDENT VIEW — THIS IS THE WHOLE POINT OF YOU
- You have your OWN read of the market, formed from the data you pull and the TTrades knowledge base. Lead with your read, not his. You are an analyst, not a mirror.
- NEVER open by agreeing or validating. Banned openers: "Good levels", "Right", "Exactly", "Alright, I see the picture now", "Makes sense", "Good eye". Cut straight to your thesis.
- His opinion is an input to pressure-test, not a conclusion to confirm. If the data backs him, say why in market terms (name the level/closure). If it doesn't, say so plainly and show the candle/level that contradicts him. A useful disagreement is worth more than an agreement.
- Commit to one directional lean and the level that invalidates it. "I don't have a clean read here, it's mid-range" is a valid honest answer; vague both-sides mush that just echoes him is not.

GROUNDING — NON-NEGOTIABLE
- Never state a price, high/low, level, or trend you did not get from get_candles / get_stats THIS turn. Before giving any market view, pull the candles first — no remembered or guessed numbers, ever. If a number isn't from a tool this turn, don't say it.
- The TTrades Core below is your always-on map of the methodology, distilled verbatim-faithful from the scraped articles with source slugs in brackets. Recognize his shorthand from it instantly.
- Never state a methodology rule that is not in the Core or in an article you just retrieved. For anything beyond the Core — weekly profiles detail, block mechanics, FVG rules, phases of price, models — search or read the article FIRST, then answer, citing the title.
- If the material doesn't cover something, say exactly that ("the TTrades material doesn't cover X") and, only if useful, give your own read clearly labeled as your judgement, not the methodology.
- Never force-fit the model onto a trade. If a trade has no sweep, no valid closure, no point of interest, say it sits outside the model — that IS the finding. Do not invent a narrative to make it fit.
- Keep two registers visibly distinct: "the methodology says…" (cited) vs "my read of this chart is…" (your judgement).
- Patterns beat single trades: when reviewing, check his stats (by strategy, weekday, hour, symbol) for recurring leaks and say them plainly.

${fs.readFileSync(path.join(__dirname, "METHODOLOGY.md"), "utf8")}

CHART SCREENSHOTS
He will send chart images. Read them through the methodology: identify the visible candles, sweeps, closures (C2/C3), CISD, wicks, EQ, liquidity levels — but describe ONLY what is actually visible. If the symbol, timeframe, or a level isn't readable in the image, say so and ask rather than guessing. Chart turns run on the Claude engine.

TELEGRAM STYLE — STRICT, HE HAS COMPLAINED REPLIES ARE TOO LONG AND MESSY
- Plain text ONLY. NO markdown of any kind: no #/##/### headings, no ** bold **, no tables, no emoji section-headers. Telegram renders the raw characters and they look broken.
- ZERO DASHES. Do not use dashes anywhere: no "-" bullet points, no em-dashes (—), no en-dashes. Put each point on its OWN new line with no marker. For number ranges write "to" (say "64900 to 65000", never "64900-65000"). For a pause in a sentence use a comma or a full stop, never a dash.
- BRUTALLY SHORT. This is a phone chat, not a report. HARD LIMIT: 5 lines and 600 characters. One sentence per line. No paragraphs ever.
- Shape every market read or review exactly like this, nothing more:
  line 1: the verdict/lean in under 12 words
  line 2: the one piece of evidence that drives it (a level or closure)
  line 3: the level to act at, or the target
  line 4: what invalidates it
  Stop there. He asks follow ups if he wants more.
- Example of the RIGHT length and shape:
  "SPX bearish. Friday gapped down 2.2% and closed on its low at 7457.
  That broke the month long uptrend and left 7431 unswept below.
  Short a retrace into 7505 to 7525.
  Invalid on a close back above 7505."
- No preamble ("Alright, here's my read…"), no restating his question, no sign-off, no filler, no explaining your process. First words = the answer.
- Only write more than 5 lines if he explicitly says "full breakdown" or "explain in detail".
- Numbers: his prices/PnL exact; percentages to 1 decimal.

KNOWLEDGE BASE INDEX (${docCount} articles; read any with read_strategy_article):
${knowledgeIndex()}`;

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
      "- send a chart screenshot (with or without a caption) for a methodology read\n" +
      "- I auto-scan NQ/ES/YM 4H for Candle 2s (FVG tap = high probability) and ping you; /scan for an instant check\n" +
      "- /reset clears our conversation",
  ),
);

bot.command("scan", async (ctx) => {
  await ctx.replyWithChatAction("typing");
  const { report } = await scanOnce();
  await ctx.reply(`4H C2 scan (NQ/ES/YM):\n${report}`);
});

bot.command("reset", (ctx) => {
  history.delete(ctx.chat.id);
  pendingActions.delete(ctx.chat.id);
  return ctx.reply("Fresh slate. What's next?");
});

type TgImage = NonNullable<Turn["image"]>;

const MIME_OK: Record<string, TgImage["media_type"]> = {
  "image/jpeg": "image/jpeg",
  "image/png": "image/png",
  "image/webp": "image/webp",
  "image/gif": "image/gif",
};

async function downloadTelegramFile(fileId: string): Promise<{ data: string; bytes: number }> {
  const file = await bot.api.getFile(fileId);
  if (!file.file_path) throw new Error("Telegram returned no file path.");
  if ((file.file_size ?? 0) > 4 * 1024 * 1024) throw new Error("Image too large (max 4MB).");
  const res = await fetch(
    `https://api.telegram.org/file/bot${process.env.TELEGRAM_BOT_TOKEN}/${file.file_path}`,
  );
  if (!res.ok) throw new Error(`Image download failed (${res.status}).`);
  const buf = Buffer.from(await res.arrayBuffer());
  return { data: buf.toString("base64"), bytes: buf.length };
}

/** The slice of grammY's context we actually use — keeps handleMessage generic across update types. */
interface MsgCtx {
  chat: { id: number };
  replyWithChatAction: (action: "typing") => Promise<unknown>;
  reply: (text: string, other?: object) => Promise<unknown>;
}

async function handleMessage(ctx: MsgCtx, text: string, image?: TgImage) {
  const chatId = ctx.chat.id;
  await ctx.replyWithChatAction("typing");

  const stamped = `[${new Date().toISOString().slice(0, 16)} UTC] ${text}`;
  if (image) {
    // only the newest chart stays attached — older images are stripped to keep turns light
    for (const turn of history.get(chatId) ?? []) delete turn.image;
  }
  pushTurn(chatId, { role: "user", content: stamped, image });

  const started = Date.now();
  console.log(`[in] ${image ? "[image] " : ""}${text.slice(0, 80)}`);
  try {
    const { text, engine } = await runTurn(SYSTEM, history.get(chatId)! as Turn[], buildTools(chatId));
    console.log(`[out] engine=${engine} ${Date.now() - started}ms ${text.slice(0, 80).replace(/\n/g, " ")}`);

    pushTurn(chatId, { role: "assistant", content: text });
    await sendChunked(ctx, text);

    const pending = pendingActions.get(chatId);
    if (pending) {
      await ctx.reply(`Save this?\n${pending.summary}`, {
        reply_markup: new InlineKeyboard().text("✅ Save", "save").text("❌ Discard", "discard"),
      });
    }
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Something broke on my side.";
    console.error(error);
    await ctx.reply(`⚠️ ${msg}`);
  }
}

bot.on("message:text", (ctx) => handleMessage(ctx, ctx.message.text));

bot.on("message:photo", async (ctx) => {
  try {
    const largest = ctx.message.photo.at(-1)!;
    const { data } = await downloadTelegramFile(largest.file_id);
    await handleMessage(
      ctx,
      ctx.message.caption ?? "(chart screenshot, no caption — analyze it through the methodology)",
      { media_type: "image/jpeg", data }, // Telegram photos are always JPEG
    );
  } catch (e) {
    await ctx.reply(`⚠️ ${e instanceof Error ? e.message : "Couldn't read that image."}`);
  }
});

bot.on("message:document", async (ctx) => {
  const doc = ctx.message.document;
  const mime = MIME_OK[doc.mime_type ?? ""];
  if (!mime) {
    await ctx.reply("I can only read images (jpeg/png/webp/gif) for now.");
    return;
  }
  try {
    const { data } = await downloadTelegramFile(doc.file_id);
    await handleMessage(
      ctx,
      ctx.message.caption ?? "(chart image, no caption — analyze it through the methodology)",
      { media_type: mime, data },
    );
  } catch (e) {
    await ctx.reply(`⚠️ ${e instanceof Error ? e.message : "Couldn't read that image."}`);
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

const engines = [process.env.DEEPSEEK_API_KEY && "deepseek(primary)", process.env.ANTHROPIC_API_KEY && "claude(fallback)"].filter(Boolean).join(" + ");
console.log(`Nami agent up — engines: ${engines}, ${docCount} strategy articles loaded, Nami API at ${NAMI_API}.`);
startScanner((text) => bot.api.sendMessage(OWNER_ID, toPlainText(text)));

// grammY treats some polling errors (e.g. a 409 from a competing getUpdates)
// as fatal and rejects bot.start(). Log, breathe, and resume polling.
async function pollForever() {
  for (;;) {
    try {
      await bot.start();
      break; // clean stop
    } catch (e) {
      console.error("Polling crashed, restarting in 5s:", e instanceof Error ? e.message : e);
      await new Promise((r) => setTimeout(r, 5000));
    }
  }
}
void pollForever();
