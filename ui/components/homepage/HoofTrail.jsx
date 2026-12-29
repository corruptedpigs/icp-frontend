"use client";

import { useEffect, useRef } from "react";

const STRIDE = 58; // pixels of mouse travel between two prints
const SPREAD = 14; // how far left and right of the path the feet land
const LIFE = 1500; // ms, the same as the fade in globals.css

// Two pointed toes, facing up.
const HOOF = `<svg viewBox="0 0 24 28" width="30" height="35" fill="currentColor">
  <path d="M10.6 3C6 5.5 2.2 12.5 2.6 19c.3 4.2 3.6 6 6 4.6 2.2-1.3 2.4-4.6 2.3-8.2-.1-4.4-.1-8.6-.3-12.4Z"/>
  <path d="M13.4 3c4.6 2.5 8.4 9.5 8 16-.3 4.2-3.6 6-6 4.6-2.2-1.3-2.4-4.6-2.3-8.2.1-4.4.1-8.6.3-12.4Z"/>
</svg>`;

// Pig hoofprints left behind the mouse cursor. Only for a mouse: a finger
// leaves none, and neither does a visitor who asked for less motion.
export default function HoofTrail() {
  const layer = useRef(null);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let last = null;
    let left = false;
    const timers = new Set();
    const step = (e) => {
      if (e.pointerType !== "mouse") return;
      const here = { x: e.clientX, y: e.clientY };
      const dx = here.x - (last?.x ?? here.x);
      const dy = here.y - (last?.y ?? here.y);
      const travelled = Math.hypot(dx, dy);
      // Start over after a jump, such as the mouse coming back into the window.
      if (!last || travelled > 300) {
        last = here;
        return;
      }
      if (travelled < STRIDE) return;
      last = here;
      left = !left;
      const side = left ? -SPREAD : SPREAD;
      const print = document.createElement("span");
      print.className = "hoof-print";
      print.innerHTML = HOOF;
      // Just behind the pig, not under it.
      const back = { x: here.x - (dx / travelled) * 40, y: here.y - (dy / travelled) * 40 };
      print.style.left = `${back.x - (dy / travelled) * side}px`;
      print.style.top = `${back.y + (dx / travelled) * side}px`;
      // 0 is up, the way the print faces.
      const heading = Math.atan2(dy, dx) + Math.PI / 2;
      print.style.rotate = `${heading}rad`;
      layer.current.append(print);
      const timer = window.setTimeout(() => {
        print.remove();
        timers.delete(timer);
      }, LIFE);
      timers.add(timer);
    };

    window.addEventListener("pointermove", step, { passive: true });
    return () => {
      window.removeEventListener("pointermove", step);
      timers.forEach(window.clearTimeout);
    };
  }, []);

  return <div ref={layer} className="hoof-layer pointer-events-none fixed inset-0 z-[34] overflow-hidden" aria-hidden="true" />;
}
