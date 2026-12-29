"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Palette } from "lucide-react";

import { useTranslations } from "../../../app/components/LanguageContext";
import { THEMES, themeImage } from "./themes";

// Picks the background of the room, from a list that opens over its button, at
// the foot of the window, and closes on a choice, on a click elsewhere or on
// Escape. `look` is that of the buttons beside it.
const ThemeMenu = ({ theme, onChange, look }) => {
  const { t } = useTranslations();
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    if (!open) return;
    const outside = (e) => { if (!box.current.contains(e.target)) setOpen(false); };
    const escape = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div ref={box} className="relative flex">
      <button
        type="button"
        aria-label={t("pigsFault.theme.title")}
        title={t("pigsFault.theme.title")}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={look}
      >
        <Palette className="h-5 w-5" aria-hidden="true" />
      </button>
      {open && (
        <ul className="absolute bottom-full left-1/2 mb-2 w-44 -translate-x-1/2 rounded-xl border border-amber-500/80 bg-black/95 p-1">
          {THEMES.map(({ key }) => (
            <li key={key}>
              <button
                type="button"
                aria-pressed={theme === key}
                onClick={() => {
                  onChange(key);
                  setOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs font-bold text-white transition-colors hover:bg-white/10"
              >
                <span aria-hidden="true" className="h-7 w-12 shrink-0 rounded border border-white/25 bg-background bg-cover bg-center" style={{ backgroundImage: themeImage(key) }} />
                {t(`pigsFault.theme.${key}`)}
                <Check className={`ml-auto size-4 text-amber-300 ${theme === key ? "" : "invisible"}`} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ThemeMenu;
