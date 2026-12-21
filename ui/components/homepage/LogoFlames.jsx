"use client";

import { useEffect, useRef } from "react";

// Yellow at the root, then orange and red as each flame rises and dies.
const COLOURS = ["255,226,110", "255,160,30", "255,84,20", "200,30,60"];
const PARTICLES = 260;
const LOGO_WIDTH = 0.58; // matches the logo in RotatingBadge

// A soft dot drawn once per colour; far cheaper than a gradient per particle.
const makeSprite = (rgb) => {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 64;
  const ctx = sprite.getContext("2d");
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, `rgba(${rgb},0.9)`);
  gradient.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  return sprite;
};

// Points on the outline of the logo, as fractions of the badge's size.
const outlineOf = (image) => {
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const width = size * LOGO_WIDTH;
  const height = (width * image.height) / image.width;
  ctx.drawImage(image, (size - width) / 2, (size - height) / 2, width, height);
  const { data } = ctx.getImageData(0, 0, size, size);
  const solid = (x, y) => data[(y * size + x) * 4 + 3] > 128;
  const points = [];
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      if (solid(x, y) && !(solid(x - 1, y) && solid(x + 1, y) && solid(x, y - 1) && solid(x, y + 1))) {
        points.push([x / size, y / size]);
      }
    }
  }
  return points;
};

// Rendered behind the logo and again, fainter, in front of it to blend the two.
const LogoFlames = ({ className = "" }) => {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext?.("2d");
    if (!ctx) return;

    const sprites = COLOURS.map(makeSprite);
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const image = new window.Image();
    let points = [];
    let particles = [];
    let frame = 0;
    let last = 0;

    // Positions and speeds are fractions of the badge, so any size works.
    const spawn = (age = 0) => {
      const [x, y] = points[Math.floor(Math.random() * points.length)];
      return {
        x,
        y,
        vx: (x - 0.5) * 0.12 + (Math.random() - 0.5) * 0.05,
        vy: -(0.07 + Math.random() * 0.13),
        life: 0.45 + Math.random() * 0.65,
        radius: 0.018 + Math.random() * 0.028,
        phase: Math.random() * 6.28,
        age,
      };
    };

    const draw = (seconds) => {
      const size = Math.round(canvas.clientWidth * (window.devicePixelRatio || 1));
      if (!size) return;
      if (canvas.width !== size) canvas.width = canvas.height = size;
      ctx.clearRect(0, 0, size, size);
      ctx.globalCompositeOperation = "lighter";
      particles = particles.map((p) => {
        const age = p.age + seconds;
        if (age > p.life) return spawn();
        const t = age / p.life;
        const x = p.x + p.vx * seconds + Math.sin(age * 9 + p.phase) * 0.0009;
        const y = p.y + p.vy * seconds;
        const radius = p.radius * (1 - t * 0.7) * size;
        ctx.globalAlpha = (1 - t) * 0.55;
        ctx.drawImage(sprites[Math.floor(t * sprites.length)], x * size - radius, y * size - radius * 1.8, radius * 2, radius * 3);
        return { ...p, x, y, age };
      });
    };

    const loop = (now) => {
      // Cap the step so a background tab does not jump on return.
      draw(Math.min((now - (last || now)) / 1000, 0.05));
      last = now;
      frame = window.requestAnimationFrame(loop);
    };

    image.onload = () => {
      points = outlineOf(image);
      if (!points.length) return;
      particles = Array.from({ length: PARTICLES }, () => {
        const p = spawn();
        const age = Math.random() * p.life;
        return { ...p, age, x: p.x + p.vx * age, y: p.y + p.vy * age };
      });
      if (still) draw(0);
      else frame = window.requestAnimationFrame(loop);
    };
    image.src = "/logo.png";

    return () => {
      image.onload = null;
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
};

export default LogoFlames;
