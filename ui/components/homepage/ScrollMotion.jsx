"use client";

import { useEffect } from "react";

const COUNT_MS = 1400;

// Counts a number up from zero. It changes the existing text node, so React
// keeps its reference to it.
const countUp = (element) => {
  const text = element.firstChild;
  const end = Number(text?.nodeValue);
  if (!Number.isFinite(end)) return;
  const start = performance.now();
  const step = (now) => {
    const done = Math.min(Math.max((now - start) / COUNT_MS, 0), 1);
    text.nodeValue = String(Math.round(end * (1 - (1 - done) ** 3)));
    if (done < 1) window.requestAnimationFrame(step);
  };
  step(start);
};

/**
 * Scroll motion for the page it is mounted on (styles in globals.css):
 * `data-reveal` blocks fade in as they are reached, and inside them `data-fill`
 * bars grow and `data-count` numbers count up. A thin line shows the scroll
 * progress. Does nothing for people who ask for reduced motion, and the page
 * reads fully without it.
 */
const ScrollMotion = () => {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    root.classList.add("motion");

    const reveal = new IntersectionObserver((entries) => {
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        target.setAttribute("data-in", "");
        // Blocks can be nested: a number belongs to the closest one only.
        target.querySelectorAll("[data-count]").forEach((el) => {
          if (el.closest("[data-reveal]") === target) countUp(el);
        });
        reveal.unobserve(target);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

    // Sections appear after the translations load, and again on a language switch.
    const watch = () =>
      document.querySelectorAll("[data-reveal]:not([data-in])").forEach((el) => reveal.observe(el));
    const added = new MutationObserver(watch);
    added.observe(document.body, { childList: true, subtree: true });
    watch();

    const bar = document.createElement("div");
    bar.className = "scroll-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
    let frame = 0;
    const progress = () => {
      frame = 0;
      const max = root.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    };
    const onScroll = () => {
      frame ||= window.requestAnimationFrame(progress);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    progress();

    return () => {
      reveal.disconnect();
      added.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.cancelAnimationFrame(frame);
      bar.remove();
      root.classList.remove("motion");
    };
  }, []);

  return null;
};

export default ScrollMotion;
