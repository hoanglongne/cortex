"use client";

import { useEffect } from "react";

/**
 * Fades sections in as they scroll into view. Only arms itself when JS runs and the
 * visitor has not asked for reduced motion, so the page never stays hidden.
 */
export function BetaMotion() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const root = document.querySelector(".beta");
    const els = Array.from(document.querySelectorAll<HTMLElement>(".b-rv"));
    const io = new IntersectionObserver(
      entries => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.08 },
    );
    // Things already on screen show at once; the rest wait for the scroll
    const h = window.innerHeight;
    for (const el of els) {
      if (el.getBoundingClientRect().top < h * 0.9) el.classList.add("in");
      else io.observe(el);
    }
    root?.classList.add("is-motion");
    return () => io.disconnect();
  }, []);
  return null;
}
