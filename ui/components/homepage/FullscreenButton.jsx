"use client";

import { useEffect, useState } from "react";
import { Maximize, Minimize } from "lucide-react";
import { useTranslations } from "../../../app/components/LanguageContext";

const FullscreenButton = ({ className = "" }) => {
  const { t } = useTranslations();
  const [supported, setSupported] = useState(false);
  const [active, setActive] = useState(false);

  useEffect(() => {
    // Some browsers (iPhone Safari) can't do it, so the button stays hidden there.
    setSupported(Boolean(document.fullscreenEnabled));
    const update = () => setActive(Boolean(document.fullscreenElement));
    update();
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);

  if (!supported) return null;

  const toggle = () => {
    const request = document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen();
    // The browser may refuse; the button then simply stays as it is.
    request?.catch(() => {});
  };

  const label = active ? t("nav.fullscreenExit") : t("nav.fullscreen");

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={`grid size-9 shrink-0 place-items-center rounded-full border border-border/60 bg-white/[0.04] text-muted-foreground backdrop-blur-md transition-all hover:text-foreground ${className}`}
    >
      {active ? <Minimize className="size-4" /> : <Maximize className="size-4" />}
    </button>
  );
};

export default FullscreenButton;
