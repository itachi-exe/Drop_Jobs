# Wardstone — Enterprise AI Security Landing Page (Build Spec)

## 0. Mission

Build a **production-polish, single-file landing page** for **Wardstone**, a *fictional* enterprise
AI-security platform ("the control plane for enterprise AI"). The page replicates the **layout,
section-by-section composition, and component design** of https://prompt.security/ — but with
**100% original copy, original brand, and an original palette**. Nothing on the page may copy the
reference's text, logos, or images.

**Quality bar:** $50k design-agency polish. Deliberate spacing rhythm, purposeful hover states,
micro-interactions, zero layout jank, zero console errors.

- Reference screenshots (study these before building):
  `/tmp/claude-1000/-home-d3f4ult/3f03e10f-99ac-46f7-8946-096d443d71bb/scratchpad/ref/*.png`
  (01-hero → 09-footer, plus full.png overview)
- Deliverable: `/home/d3f4ult/wardstone-landing/index.html`
- **Single responsive HTML file.** All CSS in one `<style>` block, all JS in one `<script>` block
  at end of body. The ONLY external requests allowed: Google Fonts (Space Grotesk, DM Sans,
  JetBrains Mono). No image files — every visual (logos, product mockups, icons, patterns) is
  built with HTML/CSS/inline-SVG.
- Primary design frame: **1440×900 (MacBook Air)**. Adapt responsively to 1024, 768, 375.
- Local only. Never deploy, never push.

## 1. Brand & Design Tokens

**Brand:** Wardstone — logo = inline SVG keystone/shield glyph + "Wardstone" wordmark
(Space Grotesk, 600). Fictional. Footer must carry "Demo concept — all content is fictional."

### Palette (CSS custom properties; do not deviate)

```css
--void:        #0A0714;   /* page-darkest: footer, deep sections */
--ink:         #120B26;   /* dark section base */
--plum-900:    #1B1140;   /* card bg on dark */
--plum-700:    #2A1B5E;   /* gradient stop / borders on dark */
--violet-600:  #6D4AFF;   /* brand primary */
--violet-400:  #9B7DFF;   /* brand light / links on dark */
--lavender-100:#F1EEFB;   /* light section bg */
--lavender-200:#E4DEF7;   /* light section alt / borders */
--paper:       #FFFFFF;
--text-dark:   #17102E;   /* headings on light */
--text-body:   #4A4364;   /* body on light */
--text-inverse:#F4F1FF;   /* headings on dark */
--text-dim:    #B7ACD9;   /* body on dark */
--amber-500:   #FFA02E;   /* CTA fill */
--amber-600:   #F08A0F;   /* CTA hover */
--amber-300:   #FFBE73;   /* eyebrow text on dark surfaces */
--crimson-600: #D92B55;   /* accent band gradient start */
--crimson-eyebrow: #C81E4F; /* eyebrows on light */
```

Gradients:
- Hero / dark bands: `linear-gradient(180deg, #0A0714 0%, #1B1140 45%, #3A2478 100%)` (tune stops per section).
- Crimson band: `linear-gradient(100deg, #D92B55 0%, #7A1E68 55%, #2A1B5E 100%)`.
- Amber CTA: flat `--amber-500`, hover `--amber-600` + soft glow shadow `0 8px 30px rgba(255,160,46,.35)`.

Contrast: all body text ≥ 4.5:1 against its background (verify: `--text-dim` on `--ink`,
`--text-body` on `--lavender-100`, dark text `#1A0F35` on amber buttons).

### Typography

- Headings: **Space Grotesk** (500/600/700). H1 clamp(44px→68px), tight leading (1.05),
  letter-spacing -0.02em.
- Body: **DM Sans** (400/500), 16–18px, line-height 1.6.
- Eyebrows/micro-labels: **JetBrains Mono** 12–13px, uppercase, letter-spacing 0.18em, 500.
- Line length ≤ 70ch on body paragraphs.

### Spacing & shape system

- Section vertical padding: 96–128px desktop, 64px tablet, 48px mobile. Consistent rhythm.
- Container: max-width 1200px, side padding 32px (16px mobile).
- Radii: cards 20px, buttons 10px, chips 999px, nav pill 16px, mockup windows 12px.
- Shadows: layered soft (`0 1px 2px rgba(10,7,20,.06), 0 12px 40px rgba(10,7,20,.12)` on light;
  violet-tinted glows on dark).
- z-index scale: nav 50, popover 40, decor 0 (decor always `pointer-events:none`).

## 2. Page Structure (replicate reference composition, in this order)

### S1 — Floating pill nav (reference: 01-hero.png)
Fixed, inset from top (16px) and sides, max-width 1264px, centered; border-radius 16px;
**dark glass** treatment: `rgba(18,11,38,.72)` + `backdrop-filter: blur(18px)` + 1px border
`rgba(155,125,255,.18)`. Left: logo. Center: links — Platform ▾, Solutions ▾, Customers,
Resources (chevrons are inline SVG; no dropdown panels needed, chevron rotates on hover).
Right: "Sign in" text link + amber button "Book a demo".
On scroll > 40px: nav gains stronger bg opacity + shadow (JS class toggle).
Mobile (≤768): hamburger (3-line SVG) opens a full-width dropdown panel under the pill with
stacked links + CTA; body scroll locks while open.

### S2 — Hero (reference: 01-hero.png)
Dark gradient (violet) full-bleed; **decor:** 2–3 giant translucent keystone/triangle outline
shapes (inline SVG, stroke `rgba(155,125,255,.14)`, no fill), positioned off-grid; subtle
radial glow behind headline. Centered stack:
1. H1 (2 lines): `Ship AI without` / `shipping risk.` — white, second line has a violet→amber
   gradient text on "shipping risk."
2. Sub (JetBrains Mono, uppercase, tracked, `--text-dim`): `EVERY MODEL. EVERY AGENT. ONE LINE OF DEFENSE.`
3. Amber CTA "Book a demo" + ghost secondary "Explore the platform" (1px violet border, hover fill).
4. Logo strip inside hero (as in reference): mono-tracked kicker in `--amber-300`:
   `SECURING AI ROLLOUTS AT THE WORLD'S MOST AMBITIOUS COMPANIES` followed by a **2×6 grid of
   translucent cards** (`rgba(244,241,255,.06)`, 1px border `rgba(155,125,255,.12)`, radius 12px)
   containing fictional wordmark "logos" (styled text, varied weights/typography for realism):
   Northwind Bank, Helioscope, Ferrostack, Bluepine Health, Quantelle, Arclight, Mistvale,
   Torusdata, Ondafleet, Copperline, Vexor Labs, Palisade Air.
   Hover: card lifts 2px, border brightens. Grid → 3×4 at 768, 2×6 → horizontal scroll-snap row at 375.

### S3 — Curved divider + risk section (light) (reference: 02-risks.png)
White section entered via **upward-sweeping curve** (SVG path or oversized border-radius block,
exactly like reference's arc). Centered:
- Eyebrow (crimson, mono): `THE NEW ATTACK SURFACE`
- H2 (dark violet): `AI adoption has outrun AI security`
- Body (≤2 lines, centered, 640px max): mentions that every new model, agent, and integration
  widens exposure — with an underlined link "See our threat research →" (violet, underline offset).
- **Chip marquee:** one full-bleed row of pill chips auto-scrolling horizontally (CSS keyframe,
  duplicated list for seamless loop, `animation-play-state: paused` on hover; static wrap under
  `prefers-reduced-motion`). Chips (light lavender bg, 1px `--lavender-200` border, dark text,
  soft shadow): Prompt Injection · Data Exfiltration · Shadow AI · Model Jailbreaks ·
  Agent Privilege Creep · Secrets Leakage · Toxic Output · PII Exposure · Tool Misuse ·
  Compliance Drift · Hallucinated Actions · Context Poisoning.

### S4 — "Introducing" band (dark) (reference: 02-risks.png bottom)
Back to dark gradient. One large rounded (24px) panel, slightly translucent
(`rgba(42,27,94,.45)`, 1px violet border), centered text:
- Eyebrow (amber-300, mono): `INTRODUCING WARDSTONE`
- H2 (white): `One control plane for every AI touchpoint`
- Sub (`--text-dim`): a single sentence about unified discovery, policy, and response across
  the org's entire AI estate.

### S5 — Four solution rows (dark) (reference: 03-solutions1.png, 04-solutions2.png)
Same dark gradient continues. Four rows, **alternating** card-left/mockup-right then
card-right/mockup-left. Each row:
- **Text card:** `--plum-900` bg (subtle inner gradient), 1px border `rgba(155,125,255,.22)`,
  radius 20px, padding 40px. Contents: amber-300 mono eyebrow (uppercase, 2 lines max) →
  H3 white (Space Grotesk 32px) → body (`--text-dim`) → amber button "See how".
  Hover: border brightens + faint violet glow.
- **Mockup cluster:** hand-built CSS "product screenshots" — overlapping floating cards with
  window chrome (3 dots), soft shadows, slight parallax offsets. Scroll-reveal: mockup pieces
  fade/slide in staggered.

Rows (all copy original):
1. Eyebrow `SHUT DOWN SHADOW AI AND DATA LEAKS` — H3 `Wardstone for Employees` — body about
   letting teams adopt AI tools while data-loss policies enforce themselves.
   Mockup: chat-app window where an outgoing message shows two redacted spans (violet highlight
   `▮▮▮▮` style) + a floating dark alert card "Sensitive data intercepted — Action: redacted"
   with a small shield icon + a mini table "New AI apps detected" (3 rows, risk pills High/Med).
2. Eyebrow `NEUTRALIZE PROMPT INJECTION IN PRODUCTION` — H3 `Wardstone for AI Products` — body
   about guarding homegrown LLM features from injection, leakage, harmful output.
   Mockup: app window with a suspicious user message flagged, floating stat cards:
   `2.4M prompts screened`, `327 injections blocked`, `0 customer incidents` (JetBrains Mono numerals).
3. Eyebrow `KEEP SECRETS OUT OF THE CONTEXT WINDOW` — H3 `Wardstone for Code Assistants` — body
   about IP/secrets protection for AI pair-programmers.
   Mockup: editor window (dark, mono font, 6–8 lines with syntax-ish coloring) where an
   `AWS_SECRET_KEY` line is struck/blocked + toast "Secret blocked from model context".
4. Eyebrow `GOVERN AUTONOMOUS AGENTS AND MCP TRAFFIC` — H3 `Wardstone for AI Agents` — body about
   permissioning, observing, and kill-switching agent fleets.
   Mockup: small node-graph (agent → tools) with one edge flagged red + permission list card
   with toggles (two allowed, one denied).

### S6 — Enterprise features (light lavender) (reference: 06-enterprise.png)
Entered via the same **curved sweep divider** (dark → `--lavender-100`). Centered header:
violet mono eyebrow `DEPLOY IN MINUTES. SEE EVERYTHING BY LUNCH.`, H2 dark `Enterprise-grade by design`.
Then **feature grid** (reference layout: 1 tall card left, 2 stacked right; collapses to 1-col):
- **Tall card — `Model-agnostic by default`:** white bg, 1px `--lavender-200` border, radius 20px.
  Contains a CSS **hub diagram**: central Wardstone glyph, two vertical rails of circular nodes
  (generic inline-SVG glyphs — brackets, sparks, cubes; NOT real vendor logos) connected by thin
  lines; nodes gently float (transform keyframes, disabled under reduced-motion). Caption line
  beneath.
- **Card — `Drops into your stack`:** icon + violet H3 + 2-line body about SDK, gateway, and
  browser-level deployment with no re-architecture.
- **Card — `Cloud or self-hosted`:** icon + violet H3 + 2-line body about SaaS vs. VPC/on-prem.
- **How-it-works strip** below the grid (requirement): 3 numbered steps in a row —
  `01 Connect` (point Wardstone at your AI traffic), `02 Observe` (live inventory + risk map),
  `03 Enforce` (policies act in-line, in real time). Numbers in JetBrains Mono amber; thin
  connector line between steps; steps stack vertically on mobile.

### S7 — Crimson red-team band (reference: 07-redteam.png)
Full-bleed crimson→violet gradient band. Decor: dotted grid pattern (CSS radial-gradient dots,
low opacity) + one giant Wardstone glyph outline (SVG stroke, `rgba(255,255,255,.08)`) bleeding
off the right edge. Centered: amber-300 mono eyebrow `ADVERSARIAL TESTING`, H2 white
`Find the failure modes before attackers do`, one-line sub, amber CTA `Explore red teaming`.

### S8 — Testimonials (light) (reference: 07-redteam.png bottom)
`--lavender-100` bg. H2 centered dark: `Security leaders run on Wardstone`.
**Carousel:** track of 5 white quote cards (radius 20px, border, soft shadow), 3 visible at 1440
(center card full opacity, side cards slightly dimmed), 1 visible on mobile. Controls: circular
prev/next buttons (violet border, arrow SVG, hover fill) + dot indicators. JS: translate track,
loop, swipe/drag support optional; buttons required. Each card: quote (2–3 sentences, original,
believable CISO voice), avatar circle (initials on violet gradient), name, role @ fictional co
(reuse logo-strip names: e.g. "Dana Okafor — CISO, Northwind Bank"; "M. Villanueva — VP Security
Engineering, Bluepine Health"; etc.).

### S9 — Resources row (light, white bg) (reference: 08-blog.png)
Header row: H2 left `Latest from the field`, right-aligned violet outline button `Visit the library`.
3-card row (stack on mobile):
1. **Featured post card:** cover art = pure-CSS generative gradient panel (violet mesh + wireframe
   cube SVG), then date (mono), title `Inside the anatomy of an indirect prompt-injection attack`,
   2-line excerpt, `Read more →` violet link with arrow that nudges right on hover.
2. **Field notes card:** lavender bg card listing 3 compact linked entries (title + date rows,
   hover: title→violet): a benchmark note, a policy template, an incident postmortem.
3. **Dark tool card** (reference has one): near-black bg with amber corner glow gradient,
   white H3 `AI Exposure Scorecard`, 2-line body (grade your org's AI attack surface in 5 min),
   `Run the scorecard →` amber link. Hover: glow intensifies.

### S10 — Final CTA + email capture (dark) (reference: 08-blog.png bottom)
Full-bleed dark violet gradient; giant triangle/keystone decor echoing hero (symmetry).
Centered: H2 white `See your AI attack surface in 20 minutes`, one-line sub (`--text-dim`),
then **email capture form** (requirement):
- Inline pill form (stack on mobile): email input (dark glass bg, violet border, white text,
  clear placeholder, `aria-label`) + amber submit `Request a walkthrough`.
- JS validation: invalid → input border flashes crimson + inline error message below
  (`role="alert"`, shake animation ≤300ms, skipped under reduced-motion). Valid → form swaps to a
  success state: check-circle SVG + `You're on the list — we'll reach out within one business day.`
- Microcopy row beneath (mono, dim): `SOC 2 TYPE II · GDPR READY · DEPLOYS IN YOUR VPC`.

### S11 — Footer (reference: 09-footer.png)
`--void` bg. Top grid: left column = logo + one-line mission + social icons (X, YouTube,
LinkedIn — inline SVG, `aria-label`s, hover: violet→white); right = 3 link columns:
**Platform** (For Employees / For AI Products / For Code Assistants / For AI Agents / Red Teaming),
**Resources** (Threat research / Field notes / Exposure Scorecard / Glossary / Trust center),
**Company** (About / Careers / Newsroom / Contact). Links `--text-dim`, hover white,
underline slide-in. Then a 1px **amber hairline** divider (as in reference), bottom row:
`© 2026 Wardstone, Inc. Demo concept — all content is fictional.` left; `Privacy · Terms` right.

## 3. Interactions & micro-interactions (all required)

1. Scroll-reveal: sections/cards fade+rise (12–20px) via IntersectionObserver, stagger 60–90ms
   between siblings; runs once; fully disabled under `prefers-reduced-motion` (content must be
   visible without JS too — reveal classes only *added* by JS).
2. Nav: bg/shadow shift on scroll; link hover = color shift + 2px underline grow; chevron rotate.
3. Buttons: hover lift 1px + glow; active press down; visible `:focus-visible` rings
   (2px violet offset on light, amber on dark) on ALL interactive elements.
4. Logo cards & feature cards: hover lift + border brighten (transform/opacity only — no
   layout-shifting scale on text).
5. Chip marquee: continuous scroll, pause on hover.
6. Carousel: animated track transitions (350ms cubic-bezier), disabled buttons state at ends
   or seamless loop — pick one and make it flawless.
7. Email form: validation states + success swap as specced.
8. Mockup clusters: staggered entrance; subtle float loop (6–8s ease-in-out) on floating alert
   cards, disabled under reduced-motion.
9. All transitions 150–350ms. `cursor: pointer` on every interactive element.

## 4. Responsive contract

- **1440×900:** matches reference composition. No wasted gutters; hero fully composed in one
  viewport height (nav + H1 + sub + CTAs visible without scroll; logo grid may extend below fold).
- **1024:** solution rows keep 2-col but tighten; feature grid 2-col.
- **768:** nav → hamburger; solution rows stack (text card above mockup); feature grid 1-col;
  carousel 1–2 cards; footer 2-col links.
- **375:** everything single column; chips marquee still works; type scale down (H1 ~38px);
  form stacks; **zero horizontal scroll/overflow at every width** (decor must be clipped via
  `overflow-x: clip` on body or section wrappers).
- `<meta name="viewport" content="width=device-width, initial-scale=1">`.

## 5. Accessibility & quality gates

- Semantic landmarks: `header/nav/main/section[aria-labelledby]/footer`; one `<h1>`; logical
  heading order; skip-to-content link.
- Alt/aria: decorative SVGs `aria-hidden="true"`; icon-only buttons get `aria-label`;
  form input labeled; carousel buttons labeled; marquee content not focus-trapping.
- Keyboard: tab order = visual order; carousel and nav operable by keyboard; focus visible.
- Contrast ≥ 4.5:1 body text everywhere (check amber button text, dim text on dark, chip text).
- `prefers-reduced-motion: reduce` kills marquee autoplay, float loops, reveal animations, shake.
- No console errors/warnings; no 404s; no layout shift on load (reserve space; font
  `display=swap`).
- Valid HTML (no unclosed tags, no duplicate ids).

## 6. Acceptance criteria (QA must verify with the browse skill)

1. Load `file:///home/d3f4ult/wardstone-landing/index.html` at 1440×900: hero composition matches
   S2; screenshot review vs reference structure (nav pill floating, centered hero, logo grid).
2. All 11 sections present in order S1→S11; visual alternation dark/light matches spec.
3. `$B console` → clean. `$B network` → only Google Fonts requests.
4. Hover states: nav link, primary CTA, logo card, solution card, chip pause, resource card,
   footer link — each visibly changes (spot-check via screenshots or computed styles).
5. Email form: submitting `foo` shows error state; `foo@bar.com` shows success state (verify via
   `$B fill/click/is visible`).
6. Carousel prev/next actually moves cards (snapshot diff).
7. Screenshots at 1440×900, 768×1024, 375×812 — no horizontal overflow
   (`document.documentElement.scrollWidth <= window.innerWidth` at each width).
8. Reduced-motion sanity: with `prefers-reduced-motion` emulated, page renders fully static and
   readable.
9. Typography/spacing pass: consistent section padding rhythm; no orphaned single-word headline
   lines at 1440; body line length ≤ ~70ch.

## 7. Out of scope

No backend, no analytics, no real vendor logos or trademarks, no deployment, no extra pages
(all nav/footer links are `href="#"` or in-page anchors). Do not modify anything outside
`/home/d3f4ult/wardstone-landing/`.
