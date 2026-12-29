"use client";

import { useEffect, useRef } from "react";

const SIZE = 52;
// Where the snout is in the drawing (44 x 44), facing each way.
const SNOUT = { right: [42, 22], left: [2, 22] };
const CLICKABLE = 'a[href], button:not(:disabled), select, summary, label, input, [role="button"], .cursor-pointer, .cursor-zoom-in';
// Places that keep the system cursor: text fields, pop-ups and embedded pages.
const PLAIN = 'textarea, input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="button"]):not([type="submit"]), [contenteditable="true"], dialog, iframe';

const Leg = ({ x, fill, className }) => (
  <g className={`pig-leg ${className}`} style={{ transformOrigin: `${x}px 31px` }}>
    <path d={`M${x - 2.7} 30h5.4l-.4 8.5h-4.6Z`} fill={fill} stroke="#5a1f33" strokeWidth=".8" />
    <path d={`M${x - 2.3} 37.3h4.6l.3 2.7h-5.2Z`} fill="#3a1d26" />
  </g>
);

// A little pig that takes the place of the mouse pointer. It walks while the
// mouse moves, stands when it stops, and grunts when something is clicked. On
// something with a `data-quiet`, it keeps its "Oink!" to itself.
// Only for a mouse: touch screens never see it.
export default function PigCursor() {
  const pig = useRef(null);

  useEffect(() => {
    const el = pig.current;
    const root = document.documentElement;
    const grunt = new Audio("/sounds/pig-grunt.mp3");
    let at = { x: 0, y: 0 };
    let facing = "right";
    let rest;
    let calm;

    const place = () => {
      const [x, y] = SNOUT[facing];
      el.style.translate = `${at.x - (x * SIZE) / 44}px ${at.y - (y * SIZE) / 44}px`;
      el.dataset.facing = facing;
    };
    const hide = () => { el.dataset.shown = "false"; };

    const move = (e) => {
      if (e.pointerType !== "mouse") return;
      root.classList.add("pig-cursor");
      const dx = e.clientX - at.x;
      // It keeps facing the same way while going straight up or down.
      if (Math.abs(dx) > 2) facing = dx > 0 ? "right" : "left";
      at = { x: e.clientX, y: e.clientY };
      place();
      el.dataset.shown = String(!e.target.closest?.(PLAIN));
      el.dataset.over = String(Boolean(e.target.closest?.(CLICKABLE)));
      el.dataset.donate = String(Boolean(e.target.closest?.("[data-donate]")));
      el.dataset.ham = String(Boolean(e.target.closest?.("[data-ham]")));
      el.dataset.walking = "true";
      window.clearTimeout(rest);
      rest = window.setTimeout(() => { el.dataset.walking = "false"; }, 160);
    };

    const press = (e) => {
      if (e.pointerType !== "mouse" || !e.target.closest?.(CLICKABLE)) return;
      el.dataset.oink = "true";
      window.clearTimeout(calm);
      calm = window.setTimeout(() => { el.dataset.oink = "false"; }, 600);
      el.dataset.quiet = String(Boolean(e.target.closest("[data-quiet]")));
      // The carousel cards and the night switch grunt by themselves.
      if (e.target.closest(".cursor-zoom-in, [data-grunts]")) return;
      grunt.currentTime = 0;
      // Stays silent if the browser refuses to play it.
      grunt.play()?.catch(() => {});
    };

    const leave = (e) => { if (!e.relatedTarget || e.relatedTarget.tagName === "IFRAME") hide(); };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", press, true);
    document.addEventListener("mouseout", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", press, true);
      document.removeEventListener("mouseout", leave);
      window.clearTimeout(rest);
      window.clearTimeout(calm);
      root.classList.remove("pig-cursor");
    };
  }, []);

  return (
    <div ref={pig} className="pig-pointer" data-shown="false" data-facing="right" aria-hidden="true">
      <svg viewBox="0 0 44 44" width={SIZE} height={SIZE} overflow="visible">
        <defs>
          <radialGradient id="pig-skin" cx=".4" cy=".3" r=".9">
            <stop offset="0" stopColor="#ffd0da" />
            <stop offset=".6" stopColor="#f29bb0" />
            <stop offset="1" stopColor="#c85c7a" />
          </radialGradient>
        </defs>
        <g className="pig-all">
          <Leg x={12} fill="#d9728c" className="pig-leg-a" />
          <Leg x={24} fill="#d9728c" className="pig-leg-b" />
          <g className="pig-body">
            <path d="M6 24c-4 0-4.5-5-1.5-5s2 4-1 3" fill="none" stroke="#e8859f" strokeWidth="1.6" strokeLinecap="round" />
            <ellipse cx="19" cy="26" rx="14" ry="10" fill="url(#pig-skin)" stroke="#5a1f33" />
            <path d="M11 28q7 7 19 2v6q-10 4-19-2Z" fill="#5b2d91" />
          </g>
          <Leg x={15} fill="#f29bb0" className="pig-leg-b" />
          <Leg x={27} fill="#f29bb0" className="pig-leg-a" />
          <g className="pig-body">
            <circle cx="30" cy="19" r="10" fill="url(#pig-skin)" stroke="#5a1f33" />
            <ellipse cx="39" cy="22" rx="3.6" ry="4.6" fill="#f7a9bb" stroke="#5a1f33" />
            <circle cx="39" cy="20.3" r=".9" fill="#5a1f33" />
            <circle cx="39" cy="23.7" r=".9" fill="#5a1f33" />
            <path d="M20 15c1-8 9-11 16-7q3 2 3 5l-6-1q-7-1-13 3Z" fill="#1c1230" stroke="#000" strokeWidth=".6" />
            <path d="M32 12.5l10 .8q0 2-3 1.7l-7-.6Z" fill="#1c1230" />
            <circle cx="28" cy="10.5" r="1.8" fill="#ffc22d" />
            <path d="M24 13l-4-5q-2 6 0 9Z" fill="#e8859f" stroke="#5a1f33" strokeWidth=".8" />
            {/* Grunting: eyes shut with joy under the raised glasses, mouth open. */}
            <g className="pig-happy">
              <path d="M28 19q2-3 4 0M34 18.500q1.500-2.500 3 0" fill="none" stroke="#3a1020" strokeWidth="1.3" strokeLinecap="round" />
              <ellipse cx="34" cy="26.500" rx="3" ry="3.400" fill="#5a1020" />
              <ellipse cx="34" cy="28" rx="2" ry="1.300" fill="#ff6f8f" />
            </g>
            <path className="pig-smile" d="M31 26q3 2 6 0" fill="none" stroke="#5a1f33" strokeLinecap="round" />
            <g className="pig-glasses">
              <path d="M29 16h9q0 4-3 4t-3.500-3q-.5 3-3 3t-2.500-3.500Z" fill="#14101c" />
              <path d="M29 17l-5-1.500" stroke="#14101c" />
              <path d="M33.500 17l1.500 1.500" stroke="#fff" strokeWidth=".8" />
            </g>
          </g>
        </g>
      </svg>
      <span className="pig-shout">Oink!</span>
      {/* Over the burn simulator (data-ham) the pig ends up as a leg of ham. */}
      <span className="pig-ham">
        <svg viewBox="0 0 48 48" width="48" height="48">
          <g transform="rotate(-40 24 24)">
            {/* Bone and its knuckle */}
            <path d="M21.500 3.500a3.500 3.500 0 0 1 2.500 2a3.500 3.500 0 1 1 3.500 4.500L27 17h-6l-.500-7a3.500 3.500 0 1 1 1-6.500Z" fill="#fbf1dc" stroke="#8a6a4a" strokeWidth="1.2" strokeLinejoin="round" />
            {/* Roasted leg, wide at the far end */}
            <path d="M20 15h8c2 6 11 10 11 19c0 8-7 12-15 12S9 42 9 34c0-9 9-13 11-19Z" fill="#a9431f" stroke="#4a1a0c" strokeWidth="1.4" />
            <path d="M13 31q10-7 22 2M11.500 37q11-6 24 3M17 24q7-4 14 1" fill="none" stroke="#6e2812" strokeWidth="1" />
            <path d="M14 34c0-6 4-9 7-13" fill="none" stroke="#f0a060" strokeWidth="2.6" strokeLinecap="round" />
            {/* Frill of paper round the shank */}
            <path d="M19 14h10l1 5l-3-2l-3 3l-3-3l-3 2Z" fill="#fff" stroke="#8a6a4a" strokeWidth=".8" />
          </g>
        </svg>
      </span>
      {/* Over the causes (data-donate) the pig turns into a coin to give. */}
      <span className="pig-coin">
        <svg viewBox="0 0 40 40" width="40" height="40">
          <circle cx="20" cy="20" r="18.5" fill="#ffc22d" stroke="#8a5200" strokeWidth="2" />
          <circle cx="20" cy="20" r="13.5" fill="#ffd860" stroke="#b97400" strokeWidth="1.5" />
          <ellipse cx="20" cy="21" rx="8.5" ry="6.5" fill="#e89a10" />
          <ellipse cx="17" cy="21" rx="1.7" ry="2.6" fill="#7a4300" />
          <ellipse cx="23" cy="21" rx="1.7" ry="2.6" fill="#7a4300" />
          <path d="M9 15a13 13 0 0 1 9-8" fill="none" stroke="#fff6d0" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </span>
    </div>
  );
}
