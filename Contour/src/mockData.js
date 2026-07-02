// Deterministic mock data for Conduit — the Mantle onchain research agent.
// All figures are illustrative, hand-tuned to read as plausible Mantle-scale numbers.

const END_DATE = "2026-07-02";

function seededNoise(i, salt) {
  const n = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

function generateTrend({ days, baseActive, volatility = 2.2, driftPerDay = 0, spike, salt = 1 }) {
  const out = [];
  let active = baseActive;
  const end = new Date(`${END_DATE}T00:00:00Z`);
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(end);
    date.setUTCDate(date.getUTCDate() - i);
    const rand = seededNoise(i, salt);
    active += (rand - 0.5) * volatility + driftPerDay;
    if (spike && i <= spike.daysAgo) {
      active += spike.amount / (spike.daysAgo + 1);
    }
    active = Math.max(8, Math.min(94, active));
    out.push({
      date: date.toISOString().slice(0, 10),
      active: Math.round(active * 10) / 10,
      idle: Math.round((100 - active) * 10) / 10,
    });
  }
  return out;
}

export const ecosystem = {
  totalTVL: 247_000_000,
  tvlDelta7d: 0.038,
  compositionRatio: { active: 62, idle: 38 },
  netFlow7d: { value: 14_200_000, direction: "in" },
  updatedAt: `${END_DATE}T09:14:00Z`,
};

export const protocols = [
  {
    id: "xstocks",
    name: "xStocks",
    ticker: "xSTOCKS",
    category: "Tokenized Equities",
    glyph: "X",
    accent: "#7dd3fc",
    tvl: 68_400_000,
    tvlDelta7d: 0.021,
    activeShare: 58,
    idleShare: 42,
    netFlow7d: 3_100_000,
    trend: generateTrend({ days: 90, baseActive: 55, driftPerDay: 0.04, salt: 2 }),
    brief: {
      whatsHappening:
        "Tokenized equity positions have grown 2.1% in the last week, with just over half of deposited collateral actively posted into lending or LP strategies.",
      whyItMatters:
        "xStocks is the largest onramp for traditional-market exposure on Mantle — its composability rate is a proxy for how much of that exposure gets put to work versus simply held.",
      whatToWatch:
        "Active share has drifted sideways for three weeks. A break above 65% would suggest holders are starting to treat tokenized equities as productive collateral, not just a parking spot.",
    },
  },
  {
    id: "spcxx",
    name: "SPCXx",
    ticker: "SPCXx",
    category: "Pre-IPO Exposure",
    glyph: "S",
    accent: "#b4f42a",
    tvl: 41_200_000,
    tvlDelta7d: 0.064,
    activeShare: 73,
    idleShare: 27,
    netFlow7d: 9_800_000,
    trend: generateTrend({
      days: 90,
      baseActive: 40,
      driftPerDay: 0.01,
      salt: 3,
      spike: { daysAgo: 3, amount: 32 },
    }),
    brief: {
      whatsHappening:
        "SPCXx active share jumped from 41% to 73% in 72 hours as roughly $9.8M rotated out of idle wallets and into lending markets and LP pairs.",
      whyItMatters:
        "This isn't new deposits — it's existing holders converting dormant pre-IPO collateral into working capital. That's the clearest signal of real conviction the ecosystem has produced this month.",
      whatToWatch:
        "Watch whether active share holds above 65% over the next week. A quick reversion back toward 40% would suggest this was opportunistic yield-chasing rather than a durable shift in behavior.",
    },
  },
  {
    id: "insightx",
    name: "InsightX",
    ticker: "INSX",
    category: "Structured Yield Vaults",
    glyph: "I",
    accent: "#c9a4ff",
    tvl: 33_100_000,
    tvlDelta7d: 0.012,
    activeShare: 66,
    idleShare: 34,
    netFlow7d: 1_400_000,
    trend: generateTrend({ days: 90, baseActive: 64, driftPerDay: 0.02, salt: 4 }),
    brief: {
      whatsHappening:
        "InsightX composability is steady at 66% active, the most consistent ratio of any tracked protocol over the last quarter.",
      whyItMatters:
        "Structured yield vaults are designed to keep capital deployed by default, so a stable high ratio here is expected rather than notable — it's the baseline other protocols are measured against.",
      whatToWatch:
        "No action signal currently. Worth re-checking if TVL growth accelerates, since new deposits typically land idle before vault strategies pick them up.",
    },
  },
  {
    id: "meridian",
    name: "Meridian Credit",
    ticker: "MRDN",
    category: "Institutional Lending",
    glyph: "M",
    accent: "#ffb454",
    tvl: 79_300_000,
    tvlDelta7d: -0.009,
    activeShare: 71,
    idleShare: 29,
    netFlow7d: -2_600_000,
    trend: generateTrend({ days: 90, baseActive: 74, driftPerDay: -0.06, salt: 5 }),
    brief: {
      whatsHappening:
        "Meridian Credit saw a $2.6M net outflow this week, the largest of any tracked protocol, while active share held near 71%.",
      whyItMatters:
        "Outflows without a drop in composability suggest institutional lenders are reallocating capital elsewhere rather than de-risking off Mantle entirely — the capital is leaving productive, not idle.",
      whatToWatch:
        "If active share starts falling alongside continued outflows, that would flip the read from rotation to genuine risk-off. Currently no sign of that.",
    },
  },
  {
    id: "basin",
    name: "Basin",
    ticker: "BASIN",
    category: "DEX / AMM",
    glyph: "B",
    accent: "#5eead4",
    tvl: 25_000_000,
    tvlDelta7d: 0.017,
    activeShare: 60,
    idleShare: 40,
    netFlow7d: 2_100_000,
    trend: generateTrend({ days: 90, baseActive: 58, driftPerDay: 0.03, salt: 6 }),
    brief: {
      whatsHappening:
        "Basin's LP composability sits at 60% active, roughly in line with its 90-day average, with modest inflows continuing week over week.",
      whyItMatters:
        "As Mantle's primary spot DEX, Basin's ratio reflects how much liquidity is actually earning fees versus sitting in shallow, unincentivized pairs.",
      whatToWatch:
        "A handful of long-tail pairs are dragging the average down. Worth isolating majors-only composability if this becomes a recurring watch item.",
    },
  },
];

export const signal = {
  label: "SPCXx composability",
  value: "73%",
  delta: "+32 pts",
  deltaLabel: "in the last 72 hours",
  interpretation:
    "Capital that had been sitting idle in SPCXx is now actively deployed into lending and LP positions — a sign holders are trusting Mantle's yield infrastructure enough to put pre-IPO collateral to work.",
  whyItMatters: "Idle capital converting to active use signals real usage, not just deposits.",
  protocolId: "spcxx",
};

export const agentBriefs = {
  ecosystem: {
    timestamp: `${END_DATE} · 09:14 UTC`,
    text:
      "Mantle's tracked TVL climbed to $247M this week, with composability holding near 62% — meaning most capital is still working rather than parked. The gap closed further after SPCXx saw a sharp jump in active deployment, pulling roughly $9.8M off the sidelines in three days. Read together, this looks like capital rotating toward yield-bearing positions rather than fresh external inflow.",
  },
  heroPreview: {
    label: "Agent Brief · Live",
    timestamp: `${END_DATE} · 09:14 UTC`,
    lines: [
      "> scanning 5 Mantle protocols…",
      "> composability ratio: 62% active / 38% idle",
      "> flagging SPCXx: +32 pts active share in 72h",
      "> net flow (7d): +$14.2M into yield-bearing positions",
    ],
    conclusion: "Read: rotation into productive capital, not new inflow.",
  },
};

export const statsRow = [
  { value: "5", label: "research dimensions tracked" },
  { value: "247M", prefix: "$", label: "Mantle TVL surfaced live" },
  { value: "<60s", label: "from raw chain data to interpreted signal" },
];
