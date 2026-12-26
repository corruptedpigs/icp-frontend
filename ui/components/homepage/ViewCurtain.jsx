"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

// Moving between the two landing views: a portal appears over the page, the view
// changes behind it, and the page goes through it (see .view-curtain).
const EVENT = "cpigs:change-view";
const COVER_MS = 700;

// Returns false when there is no curtain to do it, so the caller navigates.
export const changeView = (href) =>
  !window.dispatchEvent(new CustomEvent(EVENT, { detail: href, cancelable: true }));

const ViewCurtain = () => {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState(null); // null | "cover" | "leave"
  const from = useRef(pathname);
  const timer = useRef(0);

  // Fetched ahead, so it is there the first time.
  useEffect(() => { new Image().src = "/portal-forge.webp"; }, []);

  useEffect(() => {
    const onChange = (event) => {
      if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
      event.preventDefault();
      from.current = window.location.pathname;
      setPhase("cover");
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => router.push(event.detail), COVER_MS);
    };
    window.addEventListener(EVENT, onChange);
    return () => window.removeEventListener(EVENT, onChange);
  }, [router]);

  // Uncover once the new view is in place, or anyway if it never arrives.
  useEffect(() => {
    // Gone after the sweep even where animations are paused, as in a hidden tab.
    if (phase === "leave") {
      const done = window.setTimeout(() => setPhase(null), 950);
      return () => window.clearTimeout(done);
    }
    if (phase !== "cover") return;
    const wait = window.setTimeout(() => setPhase("leave"), pathname === from.current ? 4000 : 500);
    return () => window.clearTimeout(wait);
  }, [phase, pathname]);

  if (!phase) return null;

  return (
    <div
      className={`view-curtain view-curtain-${phase}`}
      aria-hidden="true"
    />
  );
};

export default ViewCurtain;
