import { NextResponse } from "next/server";
import { scanContent } from "@/lib/scanner";
import { ScanRequestSchema } from "@/types/scan";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body", code: "invalid_json" },
      { status: 400 },
    );
  }

  const parsed = ScanRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        code: "validation_error",
        details: parsed.error.flatten(),
      },
      { status: 400 },
    );
  }

  const result = scanContent(parsed.data);
  return NextResponse.json(result);
}

export async function GET() {
  return NextResponse.json({
    name: "Clipeus Scan API",
    version: "1.0.0",
    endpoint: "POST /api/scan",
    docs: "/docs",
  });
}
