import { NextRequest, NextResponse } from "next/server";
import { getSettings, saveSettings } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CURRENCIES = ["USD", "EUR", "NGN", "USDT"];

export function GET() {
  return NextResponse.json({ settings: getSettings() });
}

export async function PUT(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ errors: { _form: "Invalid JSON" } }, { status: 400 });
  }
  const errors: Record<string, string> = {};
  const account_name = String(body.account_name ?? "").trim();
  if (!account_name) errors.account_name = "Account name is required";
  const starting_balance = Number(body.starting_balance);
  if (!Number.isFinite(starting_balance) || starting_balance <= 0) {
    errors.starting_balance = "Starting balance must be > 0";
  }
  const base_currency = String(body.base_currency ?? "");
  if (!CURRENCIES.includes(base_currency)) errors.base_currency = "Unsupported currency";

  if (Object.keys(errors).length > 0) return NextResponse.json({ errors }, { status: 400 });
  saveSettings({ account_name, starting_balance, base_currency });
  return NextResponse.json({ settings: getSettings() });
}
