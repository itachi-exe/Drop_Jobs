# TTrades Core — distilled strictly from the scraped ttrades.com articles

This file is auto-loaded into the agent's system prompt so it recognizes the model
instantly. Every block cites its source article [slug] from agent/knowledge/.
It contains ONLY what those articles state — no outside trading lore. For depth or
anything not covered here, the agent must read the cited article before answering.

## The Fractal Model (TTFM) — the candle sequence

- Core principle: "The market cannot reverse without forming a swing high or swing
  low." Swing low = shift bearish→bullish; swing high = shift bullish→bearish.
  [ttrades-fractal-model-candle-4]
- Candle roles: Candle 1 holds the high/low that gets swept; Candle 2 is the
  reversal/manipulation candle; Candle 3 confirms/expands; Candle 4 is the
  continuation candle after a confirmed swing. [ttrades-fractal-model-candle-4,
  candle-3-closure-a-complete-guide-to-identifying-continuations-and-reversals]
- Two closure types: CONTINUATION closure = price takes the previous candle's
  high/low and closes BEYOND it (trend likely continues). REVERSAL closure = price
  sweeps the previous candle's high/low but closes BACK INSIDE its range (reversal
  evidence). [candle-3-closure-...]
- Candle 2 closure: the sweep + close-back-inside happens on candle 2 (early
  confirmation). Candle 3 closure: candle 2 fails to give it; candle 3 instead
  closes over (bullish) / below (bearish) candle 2's BODY without sweeping candle
  2's high/low — delayed confirmation; anticipate candle 4 as the expansion candle.
  [candle-3-closure-...]
- Equilibrium (EQ) rule for continuation: after a valid closure, mark candle 3's
  full range; candle 4 should wick only into the upper half (bullish) / lower half
  (bearish) of candle 3. "Expansions do not tolerate deep retracements."
  [candle-3-closure-..., ttrades-fractal-model-candle-4]
- A swing is only valid with BOTH: a point of interest (prior high/low, FVG,
  key level) AND a valid closure (C2 or C3). Missing either → ignore the swing.
  [candle-3-closure-...]
- IDEAL FORMATION: a C2 or C3 closure that SIMULTANEOUSLY creates a protected
  swing (closes through the opposing candle series). Highest-probability version;
  a C2 closure that doesn't break the opposing series is tradable but NOT ideal.
  [ttrades-ideal-formation-high-probability-swing-points]
- The model is fractal — the same logic applies on every timeframe pairing.
  [ttrades-fractal-model-candle-4, the-best-timeframes-for-ttrades-fractal-model-simple]

## Wick logic — "the fuel gauge"

- Expansion candle: small wicks both ends, large body, one-directional momentum.
  Reversal candle: opens, makes a large opposing run (long wick), closes near open.
  [how-to-trade-candle-2-ttrades-fractal-model]
- Small wick = range not yet used → supports further expansion; target deeper
  liquidity / projections. Large wick = range exhausted → tighter targets (daily
  open, session highs/lows); the CONTINUATION often comes the NEXT day.
  [how-to-trade-candle-2-..., easy-daily-bias-a-mechanical-trading-framework]
- Execution mantra: "Let the wick form, then trade the body."
  [a-simple-3-step-trading-model-full-breakdown, the-best-timeframes-...]

## CISD — Change in the State of Delivery

- Definition: price transitions from bullish→bearish delivery or vice versa; the
  market stops delivering one way and prepares to go the other. Used as the
  confirmation tool for reversals/entries.
  [understanding-the-change-in-state-of-delivery-cisd]
- Entry flow at a reversal: mark HTF prior high/low → wait for the sweep → look
  for a CISD forming a protected high/low → check wick size for target sizing.
  [how-to-trade-candle-2-...]
- IC-CISD (intracandle CISD): the refined lower-timeframe entry used inside
  aligned fractal setups. [intracandle-cisd-ic-cisd-improve-your-entries,
  a-simple-3-step-trading-model-full-breakdown]

## Protected swings & stop placement

- Protected swing forms in two steps: (1) price reaches an important level (sweeps
  a low / taps an FVG); (2) price closes over the SERIES of opposing candles that
  created that move. Bullish → protected low must hold; bearish → protected high
  must hold. [stop-loss-mastery-using-protected-swings-for-precise-invalidations]
- Stop goes beyond the protected swing (beneath protected low if long, above
  protected high if short) — the exact level where the idea is proven wrong.
- R:R adjustments: stop at the swing candle's BODY instead of wick (better R:R,
  more wick-out risk — only with big bulky opposing candles, never on large-wick
  ones), or skip and wait for the NEXT protected swing (continuation entry).
- Trending markets: trail by stacking new protected swings after each retrace
  into a point of interest (FVG or T-Spot) until the HTF target is met.
  [stop-loss-mastery-...]

## Bias — daily framework

- Every day: is price setting up a REVERSAL or a CONTINUATION? Reversals are
  framed off the previous day's high/low; continuations off the previous day's
  EQUILIBRIUM (50% of its range). Candle closures + wick size decide entry vs
  wait. [easy-daily-bias-a-mechanical-trading-framework]
- Relevant swing (daily): a daily high/low at the current extreme; the reaction
  there sets directional bias. Needs VALID SEPARATION from neighboring swings.
  [a-simple-3-step-trading-model-full-breakdown]
- FAILURE SWING: price appears to reverse but later retraces deeply back into the
  reversal area without taking the extreme → not a confirmed reversal; the
  original extreme stays the reference. Strong reversals expand away; deep
  retracements signal weakness. [a-simple-3-step-trading-model-full-breakdown]
- Two tradeable reactions at a relevant swing: SMALL WICK REVERSAL (reject +
  leave with minimal opposing run — trade it) and DAILY CONTINUATION (reversal
  already established, opposing target open). Continuation invalidation: fib 0.5
  anchored from previous day's CLOSE to its opposing high/low — price stays above
  (bullish) / below (bearish) that level. [a-simple-3-step-trading-model-full-breakdown]

## The 3-step model (top-down execution)

1. Daily bias from relevant swings. 2. Confirm with the 7-hour daily profile.
3. Execute with the Fractal Model on lower timeframes.
[a-simple-3-step-trading-model-full-breakdown]
- The 7h chart splits the day into Asia / London / New York. Three daily profiles:
  ASIA REVERSAL (18:00 candle sets the intraday extreme; London expands; NY
  continues), LONDON REVERSAL (01:00 manipulates and reverses; NY continues),
  NY REVERSAL (08:00 manipulates the intraday high/low and reverses).
- Profile invalidation (18:00/01:00 reversal → 08:00 continuation): measure
  opposing swing → 01:00 candle close; 50% of that range is the invalidation the
  08:00 wick should respect.
- Why New York: largest average range, most likely directional expansion, has
  overnight context.
- Entries: 7h+15m fractal model (confirm the 08:00 high/low formed, seek
  continuation or protected swing after the reversal CISD), or tighter aligned
  pairs (1H+5m, 30m+3m) seeking IC-CISD.

## Timeframe alignment

- Preferred stack: DAILY for bias → 4H for swing structure/wick completion → 15m
  for execution (protected swing after sweep + sharp recovery; enter on the next
  continuation candle; stop beyond the protected swing; targets fixed 2:1 or HTF
  objectives — failure swings, equal highs/lows).
  [the-best-timeframes-for-ttrades-fractal-model-simple]
- Candle-4 stack: daily swing + C3 EQ → 1H/30m for structure/PD arrays → 5m/3m
  CISD entry. [ttrades-fractal-model-candle-4]
- Session → entry TF: Asia 1H/30m; London 1H/30m/15m; NY 15m (continuations) and
  5m (reversals). [how-to-trade-candle-2-...]
- Biggest R:R when daily + intermediate + execution TF all expand together.
  [the-best-timeframes-...]

## Targets — projections & liquidity

- Projections: fib drawn on the MANIPULATION LEG from candle 2 (bullish: the low
  and the high that made it; bearish: the high and the low that made it); use
  negative levels as mechanical targets. Average leg → -2 to -2.5; expanding leg
  → -4 to -4.5; LARGE leg → only -1. Standalone targets or confluence with
  liquidity pools / equal highs-lows.
  [understanding-projections-in-the-fractal-model-a-complete-guide]
- Liquidity targets: previous candle highs/lows, equal highs/lows, session
  extremes, daily open (after large-wick reversals). [how-to-trade-candle-2-...]

## Confluence

- SMT divergence: compare correlated assets at the key level (e.g. GBPUSD vs
  EURUSD at a previous day high) — trade the one aligned with bias; avoids false
  CISDs. [how-to-trade-candle-2-..., mastering-smt-spot-divergences-in-trading,
  how-to-use-smt-divergence-ttrades-fractal-model]

## TTFM indicator vocabulary (what its plots mean)

HTF candles overlay · HTF Open · Previous EQ (50% of prior HTF candle) · C2/C3/C4
labels · Candle 1 sweep line · Bullish/Bearish CISD lines · EARLY C2 CISD (plots
before the HTF candle closes — "a heads-up but not a complete model until the
candle closes") · T-Spot zones · SMT divergence (auto, vs correlated asset) ·
Auto Bias (filters signals to HTF direction) · auto liquidity targets + fib
projections. [ttrades-fractal-model-indicator-full-guide, fractal-model-indicator]

## Shorthand the user may use

C1/C2/C3/C4 (fractal model candles) · CISD · IC-CISD · TTFM (the fractal model /
indicator) · EQ (equilibrium, 50% of a range) · DOL (draw on liquidity) · POI
(point of interest) · FVG / IFVG (fair value gap / inversion FVG) · PD array ·
OB (order block) · SMT · PO3 / AMD (power of three: accumulation-manipulation-
distribution) · OTE (optimal trade entry) · HRLR / LRLR (high/low resistance
liquidity runs) · killzone (session entry windows) · TGIF (weekly profile) ·
protected swing · failure swing · ideal formation · T-Spot.

## Not covered here — read the article first

Weekly profiles detail (5 articles), kill zones timing, order/breaker/mitigation/
propulsion block mechanics, FVG/IFVG mechanics, premium/discount, HRLR/LRLR,
draws on liquidity, phases of price 1–5, AMD/PO3 detail, scalping & swing models,
Unicorn/Son/silver-bullet models, backtesting, position sizing, relative strength.
All exist as full articles in the knowledge base — search, then cite.
