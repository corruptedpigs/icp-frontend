"use client";

import { useState } from "react";
import { Mic, MicOff, Video, VideoOff } from "lucide-react";

import { useTranslations } from "../../../app/components/LanguageContext";
import FullscreenButton from "../../../ui/components/homepage/FullscreenButton";
import ThemeMenu from "./ThemeMenu";

// The buttons of the video and of the background of the room, at the foot of the
// window. A mockup, but for full screen and the themes: the microphone and the
// camera only change their own icon.
const BUTTONS = [
  { key: "mic", Icon: Mic, Off: MicOff },
  { key: "camera", Icon: Video, Off: VideoOff },
  { key: "theme" },
  { key: "fullscreen" },
];

const LOOK = "flex h-10 w-10 items-center justify-center rounded-full border-2 border-amber-500/80 bg-black/80 text-amber-300 transition hover:scale-110 hover:bg-amber-400 hover:text-black";

const RoomControls = ({ theme, onThemeChange }) => {
  const { t } = useTranslations();
  const [off, setOff] = useState({});

  return (
    <div className="fixed bottom-4 left-1/2 z-[60] flex w-max -translate-x-1/2 gap-2">
      {BUTTONS.map(({ key, Icon, Off }) => {
        if (key === "theme") return <ThemeMenu key={key} theme={theme} onChange={onThemeChange} look={LOOK} />;
        if (key === "fullscreen") return <FullscreenButton key={key} look={LOOK} iconClass="h-5 w-5" />;
        const Shown = Off && off[key] ? Off : Icon;
        return (
          <button
            key={key}
            type="button"
            aria-label={t(`pigsFault.controls.${key}`)}
            title={t(`pigsFault.controls.${key}`)}
            aria-pressed={Off ? !off[key] : undefined}
            onClick={Off ? () => setOff((now) => ({ ...now, [key]: !now[key] })) : undefined}
            className={LOOK}
          >
            <Shown className="h-5 w-5" />
          </button>
        );
      })}
    </div>
  );
};

export default RoomControls;
