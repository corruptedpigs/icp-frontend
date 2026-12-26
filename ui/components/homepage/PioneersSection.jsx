"use client";

import { useTranslations } from "../../../app/components/LanguageContext";
import PioneersJoin from "./PioneersJoin";

const PioneersSection = () => {
  const { t, ready } = useTranslations();
  if (!ready) return null;

  return (
    <section id="pioneiros" className="pioneers-section relative overflow-hidden border-t border-border/60 pt-20 lg:pt-24">
      <div className="pioneers-backdrop absolute inset-x-0" aria-hidden="true" />
      <div className="relative mx-auto max-w-5xl px-4 text-center">
        <p className="font-heading text-xs uppercase tracking-widest text-primary">
          {t("pioneers.chips")}
        </p>
        <h2 data-reveal className="mt-3 text-3xl uppercase sm:text-4xl lg:text-5xl">{t("pioneers.title")}</h2>
        <p className="mt-3 font-display text-2xl uppercase tracking-wider text-accent text-glow-gold">
          {t("pioneers.tagline")}
        </p>

        <PioneersJoin />
      </div>
    </section>
  );
};

export default PioneersSection;
