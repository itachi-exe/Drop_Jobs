import { NextRequest, NextResponse } from "next/server";
import { deleteAllTrades, importTrades, tradeCount } from "@/lib/db";
import { generateDemoTrades } from "@/lib/seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let replace = false;
  try {
    const body = (await req.json()) as { replace?: boolean };
    replace = body.replace === true;
  } catch {
    // empty body ⇒ replace stays false
  }

  if (tradeCount() > 0 && !replace) {
    return NextResponse.json(
      { error: "Trades already exist. Pass replace: true to overwrite." },
      { status: 409 },
    );
  }
  if (replace) deleteAllTrades();
  const { inserted } = importTrades(generateDemoTrades());
  return NextResponse.json({ inserted });
}
