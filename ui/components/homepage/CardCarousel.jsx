"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "../../../app/components/LanguageContext";

// The card back first, then virtues, vices and the farm characters. Each has a
// small file in public/cards and a sharp one in public/cards/large, which is
// only loaded when the card is enlarged. Cards are 2:3; a third value gives the
// width / height of one drawn wider, so it is not squashed to fit.
const CARDS = [
  ["culpa", "A culpa não é dos porcos"],
  ["clareza", "Clareza"],
  ["ira", "Ira"],
  ["verso", "Corrupted Pigs", 800 / 1018],
  ["gula", "Gula"],
  ["frugalidade", "Frugalidade"],
  ["inveja", "Inveja"],
  ["contencao", "Contenção"],
  ["gluttony", "Gluttony", 1552 / 1994],
  ["paciencia", "Paciência"],
  ["coruja", "A Coruja Sábia"],
  ["ovelha", "A Ovelha Desorientada"],
  ["galo", "O Galo Vigia"],
];

const STEP = 360 / CARDS.length;
const SPEED = 360 / 40; // degrees per second: one turn every 40 seconds
const DRAG = 0.25; // degrees per pixel

// The cards stand on a cylinder seen from outside, turning slowly by itself.
// It holds still under the mouse or a finger, can be turned by dragging, and a
// click on a card opens it enlarged.
const CardCarousel = () => {
  const { t } = useTranslations();
  const ring = useRef(null);
  // Kept in refs: the transform changes every frame and must not re-render.
  const angle = useRef(0);
  const held = useRef({ hover: false, focus: false, dragX: null, moved: 0, open: false });
  const zoom = useRef(null);
  const [zoomed, setZoomed] = useState(null);

  const oink = useRef(null);

  const enlarge = (i) => {
    oink.current ??= new Audio("/sounds/oink.mp3");
    oink.current.currentTime = 0;
    // Stays silent if the browser refuses to play it.
    oink.current.play()?.catch(() => {});
    setZoomed(i);
    held.current.open = true;
    zoom.current.showModal();
  };

  const turn = (degrees) => {
    angle.current += degrees;
    // One last frame can run after the page has left, with the ring already gone.
    if (!ring.current) return;
    ring.current.style.transform = `translateZ(calc(-1 * var(--radius))) rotateY(${angle.current}deg)`;
  };

  useEffect(() => {
    turn(0);
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let last = 0;
    const loop = (now) => {
      const { hover, focus, dragX, open } = held.current;
      // Cap the step so a background tab does not jump on return.
      if (!hover && !focus && dragX === null && !open) turn(-SPEED * Math.min((now - (last || now)) / 1000, 0.05));
      last = now;
      frame = window.requestAnimationFrame(loop);
    };
    frame = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const release = () => {
    held.current.dragX = null;
  };

  return (
    <>
    <div
      role="region"
      aria-label={t("games.moreTitle")}
      tabIndex={0}
      className="relative mb-10 cursor-grab touch-pan-y select-none overflow-hidden py-8 [--card:clamp(10rem,42vw,15rem)] [--radius:calc(var(--card)*2.3)] [perspective:1400px] active:cursor-grabbing"
      onPointerEnter={(e) => { if (e.pointerType === "mouse") held.current.hover = true; }}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") held.current.hover = false; release(); }}
      onPointerDown={(e) => { held.current.dragX = e.clientX; held.current.moved = 0; }}
      onPointerMove={(e) => {
        if (held.current.dragX === null) return;
        const dx = e.clientX - held.current.dragX;
        held.current.moved += Math.abs(dx);
        // Capture only once it is a drag, so a plain click still reaches the card.
        if (held.current.moved > 5) e.currentTarget.setPointerCapture?.(e.pointerId);
        turn(dx * DRAG);
        held.current.dragX = e.clientX;
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onFocus={(e) => { held.current.focus = e.currentTarget.matches(":focus-visible"); }}
      onBlur={() => { held.current.focus = false; }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") turn(STEP);
        if (e.key === "ArrowRight") turn(-STEP);
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          const n = CARDS.length;
          enlarge(((Math.round(-angle.current / STEP) % n) + n) % n); // the card in front
        }
      }}
    >
      <ul ref={ring} className="relative mx-auto aspect-[2/3] w-[var(--card)] [transform-style:preserve-3d]">
        {CARDS.map(([file, name, ratio = 2 / 3], i) => (
          <li
            key={file}
            className="absolute inset-0 [backface-visibility:hidden]"
            style={{
              // Same height as the rest; extra width spills evenly on both sides.
              insetInline: `${(1 - 1.5 * ratio) * 50}%`,
              transform: `rotateY(${i * STEP}deg) translateZ(var(--radius))`,
            }}
          >
            <button
              type="button"
              tabIndex={-1}
              onClick={() => { if (held.current.moved <= 5) enlarge(i); }}
              className="h-full w-full cursor-zoom-in"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/cards/${file}.webp`} alt={name} draggable={false} className="h-full w-full rounded-xl" />
            </button>
          </li>
        ))}
      </ul>
    </div>
    <dialog
      ref={zoom}
      onClose={() => { held.current.open = false; held.current.hover = false; }}
      onClick={() => zoom.current.close()}
      aria-label={CARDS[zoomed]?.[1]}
      className="m-auto cursor-zoom-out bg-transparent p-0 backdrop:bg-black/85"
    >
      {zoomed !== null && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          key={zoomed}
          src={`/cards/large/${CARDS[zoomed][0]}.webp`}
          alt={CARDS[zoomed][1]}
          width={Math.round(900 * (CARDS[zoomed][2] ?? 2 / 3))}
          height={900}
          // The small file stands in until the large one arrives.
          style={{ background: `url(/cards/${CARDS[zoomed][0]}.webp) center / cover` }}
          className="h-[min(90vh,135vw)] w-auto max-w-[90vw] rounded-2xl object-contain"
        />
      )}
    </dialog>
    </>
  );
};

export default CardCarousel;
