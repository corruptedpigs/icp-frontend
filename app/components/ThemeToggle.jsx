"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useTranslations } from "./LanguageContext";

const STORAGE_KEY = "cpigs-theme";

const ThemeToggle = () => {
  const { t } = useTranslations();
  const [light, setLight] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY) === "light";
    setLight(stored);
    document.documentElement.classList.toggle("light", stored);
  }, []);

  const toggle = () => {
    const next = !light;
    setLight(next);
    localStorage.setItem(STORAGE_KEY, next ? "light" : "dark");
    document.documentElement.classList.toggle("light", next);
  };

  const label = light ? t("nav.themeDark") : t("nav.themeLight");

  return (
    <button
      onClick={toggle}
      className="grid size-9 shrink-0 place-items-center rounded-full border border-border/60 bg-white/[0.04] text-muted-foreground backdrop-blur-md transition-all hover:text-foreground"
      aria-label={label}
      title={label}
    >
      {light ? <Moon className="size-4" /> : <Sun className="size-4" />}
    </button>
  );
};

export default ThemeToggle;
