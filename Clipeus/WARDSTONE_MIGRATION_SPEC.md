# Clipeus Frontend Migration Spec — adopt Wardstone design system, real data only

## 0. Mission

Replace the entire Clipeus Next.js frontend (`src/app`, `src/components`) with a rebuild that
adopts the **Wardstone design system** — palette, typography, spacing/shape tokens, motion,
and section composition — from `/home/d3f4ult/wardstone-landing/index.html` and
`/home/d3f4ult/wardstone-landing/SPEC.md`. Wardstone is a fictional design study built by this
same team with 100% original copy/brand; adopting its visual system for Clipeus is not a
copyright concern.

**Hard rule: no mockup content survives.** Every fictional stat, customer logo, testimonial,
blog post, and lead-gen form in Wardstone must be replaced with real Clipeus facts or real
working functionality — never fabricated social proof, usage metrics, or compliance claims.
The backend (`src/lib/scanner/*`, `src/lib/rules/*`, `src/app/api/scan/route.ts`, `/rules/*.json`)
is correct and out of scope — do not modify it. This is a frontend reskin + rewire, not a new
product.

Build with the existing stack: Next.js App Router, TypeScript, Tailwind v4, Framer Motion,
Lucide icons, Zod. Reimplement Wardstone's vanilla JS interactions (scroll-reveal, marquee,
carousel, nav scroll-shadow, form states) as proper React/Tailwind/Framer Motion components —
do not embed Wardstone's raw `<script>` block or inline styles verbatim.

## 1. Design tokens to port (Tailwind `@theme` in `src/app/globals.css`)

Replace the current teal-on-near-black tokens with Wardstone's palette (values are exact,
copied from `wardstone-landing/SPEC.md` §1 — this is the team's own existing design-token
artifact, not third-party material):

```
--void:        #0A0714
--ink:         #120B26
--plum-900:    #1B1140
--plum-700:    #2A1B5E
--violet-600:  #6D4AFF
--violet-400:  #9B7DFF
--lavender-100:#F1EEFB
--lavender-200:#E4DEF7
--paper:       #FFFFFF
--text-dark:   #17102E
--text-body:   #4A4364
--text-inverse:#F4F1FF
--text-dim:    #B7ACD9
--amber-500:   #FFA02E
--amber-600:   #F08A0F
--amber-300:   #FFBE73
--crimson-600: #D92B55
--crimson-eyebrow: #C81E4F
```

Fonts: swap `next/font/google` from Sora/IBM Plex to **Space Grotesk** (headings, 500/600/700),
**DM Sans** (body, 400/500), **JetBrains Mono** (eyebrows/mono, 400/500). Keep semantic keep
`font-display` / `font-sans` / `font-mono` Tailwind variables so existing components don't need
per-usage class rewrites.

Spacing/shape/shadow system, responsive breakpoints, and all motion/interaction requirements:
copy verbatim from `wardstone-landing/SPEC.md` §1, §3, §4, §5 (radii, section padding rhythm,
shadow recipes, scroll-reveal stagger, reduced-motion rules, accessibility gates). Keep the
existing floating-pill navbar and hover-lift Card pattern already built in Clipeus — reskin
their colors/tokens rather than re-architecting them.

## 2. Section-by-section content mapping

Rebuild `src/components/home/*` to match Wardstone's 11-section composition and order
(`wardstone-landing/index.html` section ids: `top`, `risks`, intro-band, `platform`,
`enterprise`, redteam, `customers`, `resources`, `walkthrough`, plus nav + footer). For each,
port the **layout/motion pattern**, replace the **content** as follows:

1. **Nav** — Clipeus logo/wordmark, links (Playground / API / Architecture / About), "Docs"
   ghost button + "Try playground" primary CTA. Real routes, already exist.
2. **Hero** — two-line original headline about Clipeus (gradient accent on second line, in
   Wardstone's amber/violet style), mono sub-line, real CTAs (Open playground / Read the API),
   live terminal-preview code panel (already built — keep, reskin colors). Replace Wardstone's
   fictional customer-logo grid with a **real stat strip**: 11 detection categories · <2ms
   median scan time · 0 LLM calls made · MIT license (facts already established in the current
   build — verify against `/rules/*.json` count and `scan_ms` behavior, don't just copy the
   numbers blindly).
3. **Risks / chip marquee** — auto-scrolling chip row using the **actual 11 `DetectionCategory`
   values** (from `src/types/scan.ts` / `/rules/*.json`), not invented risk names. Eyebrow/H2
   restates the real problem statement already in the current build ("AI crypto agents are one
   injected sentence away from a loss" or a refined version).
4. **Intro band** — "Introducing Clipeus" — one real sentence on what it does (rule-based,
   explainable, pre-action).
5. **Four solution rows** (alternating card/mockup) — map to the four **real** integration
   surfaces: Task & workflow agents, Wallet-signing agents, MCP tool servers, Custom REST
   integrations (already drafted copy exists in current `home-sections.tsx`). Each mockup must
   show a **real example payload and a real flagged finding** (category + reason), grounded in
   actual `/rules/*.json` patterns — same sourcing discipline already used for the category-grid
   examples in the current build. No fake chat apps / node graphs unless they are illustrating
   genuine Clipeus behavior.
6. **Enterprise / how-it-works** — real four-step pipeline (Receive → Normalize → Match rules →
   Score) plus a "rules as data" diagram showing JSON rule files feeding the scanner (real
   architecture, already documented in `ARCHITECTURE.md`). Do not invent vendor integrations.
7. **Red-team / crimson band** — reframe around explainability/adversarial testing of the real
   rule engine; CTA routes to the real `/playground` (not a dead `href="#"`).
8. **Testimonials slot — no fabricated customers or quotes.** Replace with a carousel or grid of
   the real, documented product decisions from `AGENT_CONTEXT.md` §"Decisions made" (e.g. "No
   ML/LLM detection", "Advise-only", "Rules as JSON files") presented as design-philosophy cards,
   OR reuse the rules-vs-ML comparison table already built. Do not attribute quotes to invented
   people or companies.
9. **Resources row** — replace fake blog posts with real links to `/docs`, `/architecture`,
   `/about`. No invented articles.
10. **Final CTA** — keep Wardstone's dark full-bleed CTA band composition, but replace the fake
    email-capture lead form with the **real, functional** "Open playground" / "Read the API"
    buttons (there is no email backend — do not build a fake one). Replace the fake
    "SOC 2 / GDPR / VPC" compliance microcopy with real facts (e.g. "MIT LICENSED · RULE-BASED ·
    ZERO LLM CALLS").
11. **Footer** — existing real link columns (Product/Resources/Hackathon), real copyright line,
    reskinned to Wardstone tokens. Only include social/external icons that point to a real
    destination (e.g. the existing GitHub "Source" link) — no decorative icons pointing nowhere.

## 3. Pages beyond the home page

`/playground`, `/docs`, `/architecture`, `/about`, and the 404 page must pick up the new design
tokens (they already consume the shared `Card`/`Badge`/`Button`/`Navbar`/`Footer` primitives, so
a global token/typography swap should cascade with minimal per-page changes). Verify each page
still reads correctly against the new palette — check contrast on light-toned surfaces
(`--lavender-100`) since the current pages are dark-only today.

## 4. Verification (must pass before calling this done)

- `npx tsc --noEmit` clean.
- Dev server boots; no console errors on `/`, `/playground`, `/docs`, `/architecture`, `/about`,
  and a 404 route.
- All 11 home-page sections present in order; scroll-reveal, marquee, carousel (if built),
  nav scroll-shadow, and card hover states all function.
- The interactive demo/mockup(s) call the real `POST /api/scan` endpoint — verify with a live
  scan in the browser (not a hardcoded response).
- Responsive check at 1440, 1024, 768, 375 — no horizontal overflow at any width.
- `prefers-reduced-motion` respected (already wired via `MotionConfig` — confirm it still
  applies to any new marquee/carousel additions).
- Grep the final `src/` for any leftover Wardstone-specific fictional strings (company names,
  fake stats, "Wardstone" wordmark, `href="#"` dead links) to confirm nothing fictional survived
  the migration.

## 5. Out of scope

Do not modify `src/lib/scanner/*`, `src/lib/rules/*`, `src/app/api/scan/route.ts`, `/rules/*.json`,
or anything under `/home/d3f4ult/wardstone-landing/`. Do not push or deploy.
