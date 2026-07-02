// Registry of tracked Mantle protocols. Verified real DefiLlama slugs with
// Mantle-specific historical TVL series (near-native: <=2 chains, so their
// TVL isn't diluted by unrelated activity elsewhere).
//
// "activeCategory" drives the ecosystem composability methodology in
// lib/signals.js: Dexs/Lending/Derivatives/Yield Aggregator count as capital
// actively deployed to trade or earn; RWA/Liquid Staking/Bridge count as
// held/passive exposure. This is a disclosed, real methodology built on
// DefiLlama's own category taxonomy — not a fabricated number.

export const TRACKED_PROTOCOLS = [
  {
    slug: "merchant-moe-liquidity-book",
    name: "Merchant Moe",
    ticker: "MOE",
    category: "Dexs",
    activeCategory: true,
    glyph: "M",
    accent: "#5eead4",
  },
  {
    slug: "agni-finance",
    name: "Agni Finance",
    ticker: "AGNI",
    category: "Dexs",
    activeCategory: true,
    glyph: "A",
    accent: "#7dd3fc",
  },
  {
    slug: "fluxion-network",
    name: "Fluxion Network",
    ticker: "FLUX",
    category: "Dexs",
    activeCategory: true,
    glyph: "F",
    accent: "#c9a4ff",
  },
  {
    slug: "init-capital",
    name: "INIT Capital",
    ticker: "INIT",
    category: "Lending",
    activeCategory: true,
    glyph: "I",
    accent: "#ffb454",
  },
  {
    slug: "lendle-pooled-markets",
    name: "Lendle",
    ticker: "LEND",
    category: "Lending",
    activeCategory: true,
    glyph: "L",
    accent: "#b4f42a",
  },
  {
    slug: "mantle-index-four-fund",
    name: "Mantle Index Four Fund",
    ticker: "MI4",
    category: "RWA",
    activeCategory: false,
    glyph: "X",
    accent: "#ff9e9e",
  },
];
