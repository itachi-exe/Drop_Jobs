const BASE = "https://api.llama.fi";
const DAY = 86400;

async function getJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`DefiLlama ${res.status} on ${url}`);
  return res.json();
}

// Real chain-level TVL history for Mantle. Used for the ecosystem-wide
// total + 7d delta (genuine, not estimated).
export async function getChainTvlHistory() {
  const series = await getJson(`${BASE}/v2/historicalChainTvl/Mantle`);
  return series.map((point) => ({ date: point.date, tvl: point.tvl }));
}

// Real per-chain historical TVL for a single protocol. DefiLlama's
// top-level `change_7d` on /protocols is computed across a protocol's
// *entire* multichain footprint, which would misrepresent Mantle-specific
// health for e.g. Aave V3. Reading chainTvls.Mantle.tvl directly avoids
// that and gives an honest Mantle-only series.
export async function getProtocolMantleHistory(slug) {
  const data = await getJson(`${BASE}/protocol/${slug}`);
  const series = data?.chainTvls?.Mantle?.tvl ?? [];
  return {
    logo: data?.logo ?? null,
    history: series.map((point) => ({
      date: point.date,
      tvl: point.totalLiquidityUSD,
    })),
  };
}

// Find the closest data point to `targetUnix` in an ascending {date,tvl}[] series.
export function findClosest(series, targetUnix) {
  if (!series.length) return null;
  let best = series[0];
  let bestDiff = Math.abs(series[0].date - targetUnix);
  for (const point of series) {
    const diff = Math.abs(point.date - targetUnix);
    if (diff < bestDiff) {
      best = point;
      bestDiff = diff;
    }
  }
  return best;
}

export function daysAgo(n) {
  return Math.floor(Date.now() / 1000) - n * DAY;
}
