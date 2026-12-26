"use client";

import { useState } from "react";
import { Mic, MicOff, MonitorUp, Settings, Users, Video, VideoOff } from "lucide-react";

import { useTranslations } from "../../../app/components/LanguageContext";

// The buttons of the room, over the empty bar at the foot of the picture. Their
// places are measured on the picture (1672 wide), so they follow its size. A
// mockup: the microphone and the camera only change their own icon.
const BUTTONS = [
  { key: "mic", x: 644, Icon: Mic, Off: MicOff },
  { key: "camera", x: 740, Icon: Video, Off: VideoOff },
  { key: "screen", x: 836, Icon: MonitorUp },
  { key: "players", x: 932, Icon: Users },
  { key: "settings", x: 1027, Icon: Settings },
];

const RoomControls = () => {
  const { t } = useTranslations();
  const [off, setOff] = useState({});

  return BUTTONS.map(({ key, x, Icon, Off }) => {
    const Shown = Off && off[key] ? Off : Icon;
    return (
      <button
        key={key}
        type="button"
        aria-label={t(`pigsFault.controls.${key}`)}
        title={t(`pigsFault.controls.${key}`)}
        aria-pressed={Off ? !off[key] : undefined}
        onClick={Off ? () => setOff((now) => ({ ...now, [key]: !now[key] })) : undefined}
        style={{ left: `${(x / 1672) * 100}%`, top: `${(836 / 941) * 100}%` }}
        className="absolute flex aspect-square w-[3.5%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-amber-500/80 bg-black/60 text-amber-300 transition hover:scale-110 hover:bg-amber-400 hover:text-black"
      >
        <Shown className="h-[55%] w-[55%]" />
      </button>
    );
  });
};

export default RoomControls;
