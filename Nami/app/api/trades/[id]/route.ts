import { NextRequest, NextResponse } from "next/server";
import { deleteTrade, getTrade, updateTrade } from "@/lib/db";
import { validateTradeInput } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  const existing = getTrade(id);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ errors: { _form: "Invalid JSON" } }, { status: 400 });
  }
  // merge partial patch over the existing trade, then re-validate the whole input
  const merged = { ...existing, ...(body as Record<string, unknown>) };
  const result = validateTradeInput(merged);
  if (!result.ok) return NextResponse.json({ errors: result.errors }, { status: 400 });
  const trade = updateTrade(id, result.value);
  return NextResponse.json({ trade });
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  const ok = deleteTrade(id);
  if (!ok) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
