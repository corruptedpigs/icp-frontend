"use client";

import { Moon, Sun } from "lucide-react";

import { useTranslations } from "../../../app/components/LanguageContext";

const TURNS = [
  { key: "day", night: false, Icon: Sun },
  { key: "night", night: true, Icon: Moon },
];

// Day or night, always at hand in the corner of the window. A mockup: in a real
// round the turn would not be each player's choice.
const TurnSwitch = ({ night, onChange }) => {
  const { t } = useTranslations();

  return (
    <div className="fixed bottom-4 left-4 z-[60] flex gap-1 rounded-full border-2 border-amber-500/80 bg-black/80 p-1">
      {TURNS.map(({ key, night: value, Icon }) => (
        <button
          key={key}
          type="button"
          aria-pressed={night === value}
          onClick={() => onChange(value)}
          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-black uppercase tracking-wider transition-colors ${night === value ? (value ? "bg-[#9333ea] text-white" : "bg-amber-400 text-black") : "text-amber-200 hover:bg-white/10"}`}
        >
          <Icon className="h-4 w-4" />
          {t(`pigsFault.turn.${key}`)}
        </button>
      ))}
    </div>
  );
};

export default TurnSwitch;
