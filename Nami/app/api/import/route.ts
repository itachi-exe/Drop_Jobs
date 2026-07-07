import { NextRequest, NextResponse } from "next/server";
import { parseCsv } from "@/lib/csv";
import { importTrades } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let text: string;
  const contentType = req.headers.get("content-type") ?? "";
  if (contentType.includes("multipart/form-data")) {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }
    text = await file.text();
  } else {
    text = await req.text();
  }

  const { trades, errors } = parseCsv(text);
  const { inserted, skippedDuplicates } = importTrades(trades);
  return NextResponse.json({
    inserted,
    skipped: errors.length + skippedDuplicates,
    reasons: [
      ...errors.map((e) => `line ${e.line}: ${e.reason}`),
      ...(skippedDuplicates > 0 ? [`${skippedDuplicates} duplicate id(s) skipped`] : []),
    ],
  });
}
