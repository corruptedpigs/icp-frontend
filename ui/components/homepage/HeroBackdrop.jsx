"use client";

import { useEffect, useState } from "react";

// Wide screens with motion allowed, and no sign of a slow or metered link.
// navigator.connection is missing in Safari and Firefox, which get the video.
const wantsVideo = () => {
  if (!window.matchMedia("(min-width: 640px) and (prefers-reduced-motion: no-preference)").matches) {
    return false;
  }

  const connection = navigator.connection;
  if (!connection) return true;

  const { saveData, effectiveType, downlink } = connection;
  return !saveData && !["slow-2g", "2g", "3g"].includes(effectiveType) && !(downlink < 1.5);
};

// The fire behind the hero: a still image, with a video over it where
// wantsVideo() allows. The video is only requested once the page has loaded,
// so it never competes with the rest of the page.
const HeroBackdrop = () => {
  const [showVideo, setShowVideo] = useState(false);

  useEffect(() => {
    if (!wantsVideo()) return;

    const show = () => setShowVideo(true);
    if (document.readyState === "complete") {
      show();
      return;
    }

    window.addEventListener("load", show);
    return () => window.removeEventListener("load", show);
  }, []);

  return (
    <>
      <div className="hero-bg absolute inset-0 bg-cover bg-center" aria-hidden="true" />
      {showVideo && (
        <video
          className="hero-video absolute inset-0 h-full w-full object-cover"
          src="/images/homepage/hero/hero-fire.mp4"
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
        />
      )}
      <div className="hero-shade absolute inset-0" aria-hidden="true" />
    </>
  );
};

export default HeroBackdrop;
