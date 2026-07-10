/**
 * Archives the free TTrades Education Center (ttrades.com) into agent/knowledge/*.md
 * so the Telegram agent can ground its analysis in itachi's actual methodology.
 *
 * Uses the site's public WordPress REST API for clean post content, plus a
 * plain-HTML fetch for the indicator product page. Re-run with
 * `npm run agent:learn` whenever TTrades publishes new lessons.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import TurndownService from "turndown";

const WP_POSTS =
  "https://ttrades.com/wp-json/wp/v2/posts?per_page=10&_fields=slug,link,title,content";
const EXTRA_PAGES = ["https://ttrades.com/fractal-model-indicator/"];
const OUT_DIR = path.join(__dirname, "knowledge");
const UA = "Mozilla/5.0 (Nami trading journal; personal study archive)";

const turndown = new TurndownService({ headingStyle: "atx", codeBlockStyle: "fenced" });
turndown.remove(["script", "style", "nav", "footer", "form", "iframe"]);

/** Node's fetch (undici) intermittently times out against ttrades.com's CDN; curl is reliable. */
function curlGet(url: string, attempts = 3): { status: number; body: string } {
  for (let i = 1; ; i += 1) {
    try {
      const out = execFileSync(
        "curl",
        ["-sL", "-A", UA, "--max-time", "180", "--retry", "2", "-w", "\n%{http_code}", url],
        { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
      );
      const nl = out.lastIndexOf("\n");
      return { status: Number(out.slice(nl + 1)), body: out.slice(0, nl) };
    } catch (e) {
      if (i >= attempts) throw e;
      console.warn(`retrying (${i}/${attempts - 1}) after curl failure on ${url}`);
    }
  }
}

interface WpPost {
  slug: string;
  link: string;
  title: { rendered: string };
  content: { rendered: string };
}

const decode = (s: string) =>
  s
    .replace(/&#8211;/g, "–")
    .replace(/&#8217;/g, "'")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ");

function writeDoc(slug: string, title: string, source: string, markdown: string) {
  const md = markdown.replace(/\n{3,}/g, "\n\n").trim();
  const doc = `---\ntitle: ${title}\nsource: ${source}\nscraped: ${new Date().toISOString().slice(0, 10)}\n---\n\n${md}\n`;
  fs.writeFileSync(path.join(OUT_DIR, `${slug.slice(0, 80)}.md`), doc);
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  for (const f of fs.readdirSync(OUT_DIR)) fs.unlinkSync(path.join(OUT_DIR, f));

  const index: { slug: string; title: string; url: string }[] = [];

  // 1. All education posts via the WP REST API (paginated at 100/page)
  let page = 1;
  for (;;) {
    const res = curlGet(`${WP_POSTS}&page=${page}`);
    if (res.status === 400) break; // past the last page
    if (res.status !== 200) throw new Error(`WP API ${res.status}`);
    const posts = JSON.parse(res.body) as WpPost[];
    if (posts.length === 0) break;
    for (const post of posts) {
      const title = decode(post.title.rendered);
      const md = turndown.turndown(post.content.rendered);
      if (md.length < 200) {
        console.warn(`✗ ${post.slug}: too short, skipped`);
        continue;
      }
      writeDoc(post.slug, title, post.link, md);
      index.push({ slug: post.slug.slice(0, 80), title, url: post.link });
      console.log(`✓ ${title}`);
    }
    if (posts.length < 10) break;
    page += 1;
  }

  // 2. The TTFM indicator page (a WP "page", not a post) via plain HTML
  for (const url of EXTRA_PAGES) {
    try {
      const html = curlGet(url).body;
      const title =
        html.match(/<meta property="og:title" content="([^"]+)"/i)?.[1] ?? "TTFM Indicator";
      const body = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1] ?? html;
      const slug = url.replace(/\/$/, "").split("/").pop()!;
      writeDoc(slug, decode(title), url, turndown.turndown(body));
      index.push({ slug, title: decode(title), url });
      console.log(`✓ ${title}`);
    } catch (e) {
      console.warn(`✗ ${url}: ${e instanceof Error ? e.message : e}`);
    }
  }

  index.sort((a, b) => a.title.localeCompare(b.title));
  fs.writeFileSync(
    path.join(OUT_DIR, "_index.json"),
    JSON.stringify({ scraped: new Date().toISOString(), docs: index }, null, 2),
  );
  console.log(`\nDone: ${index.length} documents → ${OUT_DIR}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
