import { NextResponse } from "next/server";
import { serializeCsv } from "@/lib/csv";
import { listTrades } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET() {
  const csv = serializeCsv(listTrades());
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="nami-trades-${new Date()
        .toISOString()
        .slice(0, 10)}.csv"`,
    },
  });
}
