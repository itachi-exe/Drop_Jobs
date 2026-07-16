"use client";

import { useEffect } from "react";

/**
 * Ports the original file's scroll-reveal script: gates the reveal CSS
 * behind html.js so content is always visible without JS, staggers
 * siblings that share a parent (80ms steps, capped at 320ms), and
 * reveals once via IntersectionObserver.
 */
export function WsReveal() {
  useEffect(() => {
    document.documentElement.classList.remove("no-js");
    document.documentElement.classList.add("js");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const revealEls = Array.from(
      document.querySelectorAll<HTMLElement>(".ws [data-reveal]"),
    );

    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("in"));
      return;
    }

    const groups = new Map<HTMLElement | null, number>();
    revealEls.forEach((el) => {
      const key = el.parentElement;
      const i = groups.get(key) ?? 0;
      el.style.setProperty("--rd", `${Math.min(i * 80, 320)}ms`);
      groups.set(key, i + 1);
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    revealEls.forEach((el) => io.observe(el));

    return () => io.disconnect();
  }, []);

  return null;
}
