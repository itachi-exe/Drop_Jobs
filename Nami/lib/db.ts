import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type { AppSettings, Trade, TradeInput } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "nami.db");

let db: Database.Database | null = null;

const SCHEMA = `
CREATE TABLE IF NOT EXISTS trades (
  id          TEXT PRIMARY KEY,
  symbol      TEXT NOT NULL,
  asset_class TEXT NOT NULL DEFAULT 'crypto',
  direction   TEXT NOT NULL,
  entry_price REAL NOT NULL,
  exit_price  REAL,
  quantity    REAL NOT NULL,
  fees        REAL NOT NULL DEFAULT 0,
  risk_amount REAL,
  entry_time  TEXT NOT NULL,
  exit_time   TEXT,
  strategy    TEXT,
  setup       TEXT,
  notes       TEXT,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_trades_exit_time ON trades(exit_time);
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
`;

const DEFAULT_SETTINGS: AppSettings = {
  account_name: "Main Account",
  starting_balance: 10000,
  base_currency: "USD",
};

export function getDb(): Database.Database {
  if (db) return db;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.exec(SCHEMA);
  return db;
}

const rowToTrade = (row: Record<string, unknown>): Trade => row as unknown as Trade;

export function listTrades(): Trade[] {
  const rows = getDb()
    .prepare("SELECT * FROM trades ORDER BY COALESCE(exit_time, entry_time) DESC")
    .all() as Record<string, unknown>[];
  return rows.map(rowToTrade);
}

export function getTrade(id: string): Trade | null {
  const row = getDb().prepare("SELECT * FROM trades WHERE id = ?").get(id) as
    | Record<string, unknown>
    | undefined;
  return row ? rowToTrade(row) : null;
}

const INSERT_SQL = `INSERT INTO trades
  (id, symbol, asset_class, direction, entry_price, exit_price, quantity, fees,
   risk_amount, entry_time, exit_time, strategy, setup, notes, created_at, updated_at)
  VALUES (@id, @symbol, @asset_class, @direction, @entry_price, @exit_price, @quantity,
   @fees, @risk_amount, @entry_time, @exit_time, @strategy, @setup, @notes, @created_at, @updated_at)`;

export function createTrade(input: TradeInput): Trade {
  const now = new Date().toISOString();
  const trade: Trade = { id: crypto.randomUUID(), ...input, created_at: now, updated_at: now };
  getDb().prepare(INSERT_SQL).run(trade);
  return trade;
}

export function updateTrade(id: string, input: TradeInput): Trade | null {
  const existing = getTrade(id);
  if (!existing) return null;
  const updated: Trade = {
    ...existing,
    ...input,
    id,
    updated_at: new Date().toISOString(),
  };
  getDb()
    .prepare(
      `UPDATE trades SET symbol=@symbol, asset_class=@asset_class, direction=@direction,
       entry_price=@entry_price, exit_price=@exit_price, quantity=@quantity, fees=@fees,
       risk_amount=@risk_amount, entry_time=@entry_time, exit_time=@exit_time,
       strategy=@strategy, setup=@setup, notes=@notes, updated_at=@updated_at WHERE id=@id`,
    )
    .run(updated);
  return updated;
}

export function deleteTrade(id: string): boolean {
  return getDb().prepare("DELETE FROM trades WHERE id = ?").run(id).changes > 0;
}

export function deleteAllTrades(): number {
  return getDb().prepare("DELETE FROM trades").run().changes;
}

export function tradeCount(): number {
  return (getDb().prepare("SELECT COUNT(*) AS n FROM trades").get() as { n: number }).n;
}

/** Insert trades preserving their ids; returns number inserted (duplicates skipped). */
export function importTrades(trades: Trade[]): { inserted: number; skippedDuplicates: number } {
  const d = getDb();
  const stmt = d.prepare(INSERT_SQL);
  let inserted = 0;
  let skippedDuplicates = 0;
  const run = d.transaction((batch: Trade[]) => {
    for (const t of batch) {
      const exists = d.prepare("SELECT 1 FROM trades WHERE id = ?").get(t.id);
      if (exists) {
        skippedDuplicates += 1;
        continue;
      }
      stmt.run(t);
      inserted += 1;
    }
  });
  run(trades);
  return { inserted, skippedDuplicates };
}

export function getSettings(): AppSettings {
  const rows = getDb().prepare("SELECT key, value FROM settings").all() as {
    key: string;
    value: string;
  }[];
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return {
    account_name: map.account_name ?? DEFAULT_SETTINGS.account_name,
    starting_balance: map.starting_balance
      ? Number(map.starting_balance)
      : DEFAULT_SETTINGS.starting_balance,
    base_currency: map.base_currency ?? DEFAULT_SETTINGS.base_currency,
  };
}

export function saveSettings(s: AppSettings): void {
  const stmt = getDb().prepare(
    "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
  );
  const run = getDb().transaction(() => {
    stmt.run("account_name", s.account_name);
    stmt.run("starting_balance", String(s.starting_balance));
    stmt.run("base_currency", s.base_currency);
  });
  run();
}
