"use client";

import { useEffect, useRef } from "react";
import { Moon, Sun } from "lucide-react";

import { useTranslations } from "../../../app/components/LanguageContext";

// Day or night, in one button that says which it is and goes to the other. A
// mockup: in a real round the turn would not be each player's choice.
const TurnSwitch = ({ night, onChange }) => {
  const { t } = useTranslations();
  const grunts = useRef(null);

  // The pigs grunt as night falls, and go quiet if it is day again.
  useEffect(() => {
    if (!night) return;
    grunts.current ??= new Audio("/sounds/oink.mp3");
    const sound = grunts.current;
    sound.currentTime = 0;
    // Stays silent if the browser refuses to play it.
    sound.play()?.catch(() => {});
    return () => sound.pause();
  }, [night]);

  const Icon = night ? Moon : Sun;

  return (
    <button
      type="button"
      title={t(`pigsFault.turn.${night ? "toDay" : "toNight"}`)}
      data-grunts={night ? undefined : ""}
      onClick={() => onChange(!night)}
      className={`flex min-w-[6.5em] items-center justify-center gap-1 whitespace-nowrap rounded-full border-2 border-amber-500/80 px-3 py-1.5 text-xs font-black uppercase tracking-wider transition hover:brightness-110 md:px-[0.6cqw] md:py-[0.35cqw] md:text-[length:max(9px,1cqw)] ${night ? "bg-[#9333ea] text-white" : "bg-amber-400 text-black"}`}
    >
      <Icon className="size-[1.3em]" aria-hidden="true" />
      {t(`pigsFault.turn.${night ? "night" : "day"}`)}
    </button>
  );
};

export default TurnSwitch;
