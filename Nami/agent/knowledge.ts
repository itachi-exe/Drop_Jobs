/**
 * Lightweight retrieval over the scraped TTrades knowledge base.
 * No embeddings — TF-scored keyword match is plenty for ~100 focused articles,
 * and it keeps the agent fully offline apart from the Claude API itself.
 */
import fs from "node:fs";
import path from "node:path";

const KNOWLEDGE_DIR = path.join(__dirname, "knowledge");

export interface KnowledgeDoc {
  slug: string;
  title: string;
  source: string;
  content: string; // markdown body without frontmatter
  terms: Map<string, number>;
}

const STOP = new Set(
  "the a an and or of to in on for with is are was be as at by it this that from you your how what when why i".split(
    " ",
  ),
);

function tokenize(text: string): string[] {
  return (text.toLowerCase().match(/[a-z0-9][a-z0-9'-]*/g) ?? []).filter(
    (t) => (t.length > 1 || /\d/.test(t)) && !STOP.has(t),
  );
}

/** TTrades shorthand → the wording the articles actually use. Applied to queries only. */
const ALIASES: Record<string, string> = {
  c1: "candle 1 sweep",
  c2: "candle 2 closure",
  c3: "candle 3 closure",
  c4: "candle 4 continuation",
  ttfm: "fractal model",
  eq: "equilibrium",
  dol: "draw on liquidity",
  poi: "point of interest",
  fvg: "fair value gap",
  ifvg: "inversion fair value gap",
  ob: "order block",
  po3: "power of three accumulation manipulation distribution",
  amd: "accumulation manipulation distribution",
  ote: "optimal trade entry",
  hrlr: "high resistance liquidity",
  lrlr: "low resistance liquidity",
  smt: "smt divergence",
  tgif: "tgif weekly profile",
  killzone: "kill zones",
  killzones: "kill zones",
  stdv: "standard deviation projections",
  ny: "new york",
  mss: "market structure shift",
  bias: "daily bias",
};

function expandQuery(query: string): string {
  const words = query.toLowerCase().split(/\s+/);
  return words.map((w) => ALIASES[w.replace(/[^a-z0-9]/g, "")] ?? w).join(" ");
}

let cache: KnowledgeDoc[] | null = null;

export function loadKnowledge(): KnowledgeDoc[] {
  if (cache) return cache;
  const docs: KnowledgeDoc[] = [];
  if (!fs.existsSync(KNOWLEDGE_DIR)) return docs;
  for (const file of fs.readdirSync(KNOWLEDGE_DIR)) {
    if (!file.endsWith(".md")) continue;
    const raw = fs.readFileSync(path.join(KNOWLEDGE_DIR, file), "utf8");
    const fm = raw.match(/^---\n([\s\S]*?)\n---\n/);
    const title = fm?.[1].match(/^title:\s*(.+)$/m)?.[1]?.trim() ?? file;
    const source = fm?.[1].match(/^source:\s*(.+)$/m)?.[1]?.trim() ?? "";
    const content = fm ? raw.slice(fm[0].length).trim() : raw;
    const terms = new Map<string, number>();
    for (const t of tokenize(`${title} ${title} ${title} ${content}`)) {
      terms.set(t, (terms.get(t) ?? 0) + 1);
    }
    docs.push({ slug: file.replace(/\.md$/, ""), title, source, content, terms });
  }
  cache = docs;
  return docs;
}

export function knowledgeIndex(): string {
  return loadKnowledge()
    .map((d) => `- ${d.slug} — ${d.title}`)
    .sort()
    .join("\n");
}

export function searchKnowledge(query: string, k = 3): KnowledgeDoc[] {
  const docs = loadKnowledge();
  const qTerms = tokenize(expandQuery(query));
  if (qTerms.length === 0) return [];
  const scored = docs
    .map((doc) => {
      let score = 0;
      for (const q of qTerms) {
        const tf = doc.terms.get(q) ?? 0;
        if (tf > 0) score += 1 + Math.log(tf); // presence matters more than repetition
        if (doc.title.toLowerCase().includes(q)) score += 3;
      }
      return { doc, score };
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, k).map((s) => s.doc);
}

export function getDoc(slug: string): KnowledgeDoc | undefined {
  return loadKnowledge().find((d) => d.slug === slug);
}
