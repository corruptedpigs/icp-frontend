"use client";

import { VideoOff } from "lucide-react";

import { useTranslations } from "../../../app/components/LanguageContext";

// At night the pure lose their video. The boxes of their seats, measured on the
// picture (1672 by 941). A mockup: there is no video yet.
const COLUMNS = [262, 570, 855, 1140];
const ROWS = [34, 317, 590];
const PURE = [2, 4, 5, 6, 8, 9, 10];

const NightCameras = () => {
  const { t } = useTranslations();

  return PURE.map((seat) => (
    <div
      key={seat}
      style={{
        left: `${((COLUMNS[(seat - 1) % 4] + 14) / 1672) * 100}%`,
        top: `${((ROWS[Math.floor((seat - 1) / 4)] + 48) / 941) * 100}%`,
        width: `${(245 / 1672) * 100}%`,
        height: `${(195 / 941) * 100}%`,
      }}
      className="absolute flex flex-col items-center justify-center gap-1 text-[#d8b4fe]"
    >
      <VideoOff className="h-1/4 w-1/4" />
      <p className="text-[clamp(9px,0.8vw,15px)] font-bold uppercase tracking-wider">{t("pigsFault.turn.noVideo")}</p>
    </div>
  ));
};

export default NightCameras;
