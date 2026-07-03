// In-memory per-wallet daily chat message counter. Single-process only —
// same documented tradeoff as lib/cache.js: fine for a `next dev`/`next
// start` demo, not shared across serverless instances or restarts.

const DAILY_LIMIT = 10;
const store = new Map();

function todayKey(wallet) {
  return `${wallet.toLowerCase()}:${new Date().toISOString().slice(0, 10)}`;
}

export function checkWalletLimit(wallet) {
  const count = store.get(todayKey(wallet)) ?? 0;
  return { allowed: count < DAILY_LIMIT, remaining: Math.max(DAILY_LIMIT - count, 0) };
}

// Call only after checkWalletLimit has allowed the request. Returns the
// remaining count after this message is counted.
export function recordWalletMessage(wallet) {
  const key = todayKey(wallet);
  const count = (store.get(key) ?? 0) + 1;
  store.set(key, count);
  return Math.max(DAILY_LIMIT - count, 0);
}

export const DAILY_MESSAGE_LIMIT = DAILY_LIMIT;
