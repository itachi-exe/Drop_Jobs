"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/* Real design decisions, documented in AGENT_CONTEXT.md § "Decisions made". */
const DECISIONS = [
  {
    initials: "01",
    name: "No ML, no drift",
    role: "Design decision · AGENT_CONTEXT.md",
    text: "No LLMs anywhere in the detection path. Regex, Unicode heuristics, and weighted scoring — the same input always produces the same verdict.",
  },
  {
    initials: "02",
    name: "Advise, never decide",
    role: "Design decision · AGENT_CONTEXT.md",
    text: "Clipeus returns a risk report, never a block. Acting on the verdict belongs to your agent or your human.",
  },
  {
    initials: "03",
    name: "Rules as data",
    role: "Design decision · AGENT_CONTEXT.md",
    text: "Detections are JSON files, not code. Drop a file in /rules and the scanner picks it up — no redeploys, no rewrites.",
  },
  {
    initials: "04",
    name: "Action-aware scoring",
    role: "Design decision · AGENT_CONTEXT.md",
    text: "Scoring is action-aware. The same text scores higher when a transfer or payment is pending — mild multipliers, text findings stay primary.",
  },
  {
    initials: "05",
    name: "Boring architecture",
    role: "Design decision · AGENT_CONTEXT.md",
    text: "One Next.js app: no microservices, no queues, no event buses. Boring on purpose, so the detection logic stays auditable.",
  },
];

export function WsTestimonials() {
  const trackRef = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(3);
  const [positions, setPositions] = useState(DECISIONS.length - 3 + 1);
  const [offset, setOffset] = useState(0);
  const [tick, setTick] = useState(0);

  const measure = useCallback(() => {
    const w = window.innerWidth;
    const vis = w > 900 ? 3 : w > 640 ? 2 : 1;
    setVisible(vis);
    setPositions(Math.max(1, DECISIONS.length - vis + 1));
    setTick((t) => t + 1);
  }, []);

  useEffect(() => {
    measure();
    let timer: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(measure, 120);
    };
    window.addEventListener("resize", onResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", onResize);
    };
  }, [measure]);

  useEffect(() => {
    setIndex((i) => Math.min(i, positions - 1));
  }, [positions]);

  useEffect(() => {
    const first = trackRef.current?.children[0] as HTMLElement | undefined;
    if (!first) return;
    const gap = 24;
    const step = first.getBoundingClientRect().width + gap;
    setOffset(-index * step);
  }, [index, tick]);

  const center = index + Math.floor(visible / 2);

  return (
    <section className="testimonials" id="principles" aria-labelledby="testi-title">
      <div className="wrap">
        <h2 className="h2" id="testi-title" data-reveal="">Opinionated by design</h2>
        <div className="carousel" data-reveal="">
          <div className="carousel-viewport">
            <ul
              className="carousel-track"
              ref={trackRef}
              style={{ transform: `translateX(${offset}px)` }}
            >
              {DECISIONS.map((d, i) => (
                <li key={d.name}>
                  <figure className={`quote-card${i === center ? " focus" : ""}`}>
                    <blockquote><p>{d.text}</p></blockquote>
                    <figcaption className="quote-who">
                      <span className="quote-avatar" aria-hidden="true">{d.initials}</span>
                      <span>
                        <span className="quote-name">{d.name}</span>
                        <br />
                        <span className="quote-role">{d.role}</span>
                      </span>
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </div>
          <div className="carousel-controls">
            <button
              className="car-btn"
              aria-label="Previous decisions"
              onClick={() => setIndex((i) => (i - 1 + positions) % positions)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <div className="car-dots">
              {Array.from({ length: positions }, (_, i) => (
                <button
                  key={i}
                  className={`car-dot${i === index ? " active" : ""}`}
                  aria-label={`Go to position ${i + 1}`}
                  aria-current={i === index ? "true" : undefined}
                  onClick={() => setIndex(i)}
                />
              ))}
            </div>
            <button
              className="car-btn"
              aria-label="Next decisions"
              onClick={() => setIndex((i) => (i + 1) % positions)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 6 6 6-6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
