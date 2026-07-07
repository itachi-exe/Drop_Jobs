import type { Trade } from "./types";
import { validateTradeInput } from "./validate";

export const CSV_COLUMNS = [
  "id",
  "symbol",
  "asset_class",
  "direction",
  "entry_price",
  "exit_price",
  "quantity",
  "fees",
  "risk_amount",
  "entry_time",
  "exit_time",
  "strategy",
  "setup",
  "notes",
  "created_at",
  "updated_at",
] as const;

function escapeField(v: string | number | null): string {
  if (v === null) return "";
  const s = String(v);
  if (/[",\n\r]/.test(s)) return `"${s.replaceAll('"', '""')}"`;
  return s;
}

export function serializeCsv(trades: Trade[]): string {
  const lines = [CSV_COLUMNS.join(",")];
  for (const t of trades) {
    lines.push(CSV_COLUMNS.map((c) => escapeField(t[c])).join(","));
  }
  return lines.join("\n") + "\n";
}

export interface CsvParseResult {
  trades: Trade[];
  errors: { line: number; reason: string }[];
}

interface CsvRecord {
  fields: string[];
  line: number; // 1-based line the record starts on
}

/** RFC-4180 tokenizer that supports quoted fields with embedded commas/newlines. */
function tokenize(text: string): CsvRecord[] {
  const records: CsvRecord[] = [];
  let fields: string[] = [];
  let field = "";
  let inQuotes = false;
  let line = 1;
  let recordStart = 1;
  let sawAny = false;

  const pushField = () => {
    fields.push(field);
    field = "";
  };
  const pushRecord = () => {
    pushField();
    // skip records that are entirely empty (trailing newline)
    if (!(fields.length === 1 && fields[0] === "")) {
      records.push({ fields, line: recordStart });
    }
    fields = [];
    recordStart = line;
  };

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    sawAny = true;
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        if (ch === "\n") line += 1;
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      pushField();
    } else if (ch === "\n") {
      line += 1;
      pushRecord();
    } else if (ch !== "\r") {
      field += ch;
    }
  }
  if (sawAny && (field !== "" || fields.length > 0)) pushRecord();
  return records;
}

function isIso(s: string): boolean {
  return s !== "" && !Number.isNaN(new Date(s).getTime());
}

export function parseCsv(text: string): CsvParseResult {
  const errors: CsvParseResult["errors"] = [];
  const trades: Trade[] = [];
  const records = tokenize(text);

  if (records.length === 0) {
    return { trades, errors: [{ line: 1, reason: "Empty file" }] };
  }

  const header = records[0];
  if (header.fields.join(",") !== CSV_COLUMNS.join(",")) {
    return {
      trades,
      errors: [{ line: header.line, reason: `Header must be exactly: ${CSV_COLUMNS.join(",")}` }],
    };
  }

  for (const rec of records.slice(1)) {
    if (rec.fields.length !== CSV_COLUMNS.length) {
      errors.push({
        line: rec.line,
        reason: `Expected ${CSV_COLUMNS.length} columns, got ${rec.fields.length}`,
      });
      continue;
    }
    const raw = Object.fromEntries(CSV_COLUMNS.map((c, i) => [c, rec.fields[i]])) as Record<
      (typeof CSV_COLUMNS)[number],
      string
    >;

    if (raw.id.trim() === "") {
      errors.push({ line: rec.line, reason: "Missing id" });
      continue;
    }
    if (!isIso(raw.created_at) || !isIso(raw.updated_at)) {
      errors.push({ line: rec.line, reason: "Invalid created_at/updated_at" });
      continue;
    }

    const result = validateTradeInput({
      symbol: raw.symbol,
      asset_class: raw.asset_class,
      direction: raw.direction,
      entry_price: raw.entry_price,
      exit_price: raw.exit_price === "" ? null : raw.exit_price,
      quantity: raw.quantity,
      fees: raw.fees === "" ? 0 : raw.fees,
      risk_amount: raw.risk_amount === "" ? null : raw.risk_amount,
      entry_time: raw.entry_time,
      exit_time: raw.exit_time === "" ? null : raw.exit_time,
      strategy: raw.strategy === "" ? null : raw.strategy,
      setup: raw.setup === "" ? null : raw.setup,
      notes: raw.notes === "" ? null : raw.notes,
    });

    if (!result.ok) {
      const reason = Object.entries(result.errors)
        .map(([k, v]) => `${k}: ${v}`)
        .join("; ");
      errors.push({ line: rec.line, reason });
      continue;
    }

    trades.push({
      id: raw.id.trim(),
      ...result.value,
      created_at: raw.created_at,
      updated_at: raw.updated_at,
    });
  }

  return { trades, errors };
}
