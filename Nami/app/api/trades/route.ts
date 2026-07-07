import { NextRequest, NextResponse } from "next/server";
import { createTrade, deleteAllTrades, listTrades } from "@/lib/db";
import { isClosed, outcome } from "@/lib/metrics";
import { filterByRange, normalizeRange } from "@/lib/range";
import { validateTradeInput } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  let trades = filterByRange(listTrades(), normalizeRange(q.get("range")));

  const symbol = q.get("symbol")?.trim().toUpperCase();
  if (symbol) trades = trades.filter((t) => t.symbol.includes(symbol));

  const direction = q.get("direction");
  if (direction === "long" || direction === "short") {
    trades = trades.filter((t) => t.direction === direction);
  }

  const strategy = q.get("strategy");
  if (strategy) trades = trades.filter((t) => (t.strategy ?? "Untagged") === strategy);

  const out = q.get("outcome");
  if (out === "open") trades = trades.filter((t) => !isClosed(t));
  else if (out === "win" || out === "loss" || out === "breakeven") {
    trades = trades.filter((t) => isClosed(t) && outcome(t) === out);
  }

  const date = q.get("date");
  if (date) {
    trades = trades.filter((t) =>
      isClosed(t) ? t.exit_time.slice(0, 10) === date : t.entry_time.slice(0, 10) === date,
    );
  }

  return NextResponse.json({ trades });
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ errors: { _form: "Invalid JSON" } }, { status: 400 });
  }
  const result = validateTradeInput(body);
  if (!result.ok) return NextResponse.json({ errors: result.errors }, { status: 400 });
  const trade = createTrade(result.value);
  return NextResponse.json({ trade }, { status: 201 });
}

/** Danger zone: wipe all trades. Requires { confirm: "DELETE" }. */
export async function DELETE(req: NextRequest) {
  let confirmWord = "";
  try {
    const body = (await req.json()) as { confirm?: string };
    confirmWord = body.confirm ?? "";
  } catch {
    // fallthrough to rejection
  }
  if (confirmWord !== "DELETE") {
    return NextResponse.json({ error: 'Confirmation required: pass { confirm: "DELETE" }' }, { status: 400 });
  }
  const deleted = deleteAllTrades();
  return NextResponse.json({ deleted });
}
