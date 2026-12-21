"use client";

import { ExternalLink } from "lucide-react";
import { useTranslations } from "../../../app/components/LanguageContext";

const ZEALY_URL =
  process.env.NEXT_PUBLIC_ZEALY_URL || "https://zealy.io/cw/cpigssatiresquad/questboard";
const BREVO_FORM_URL = process.env.NEXT_PUBLIC_BREVO_FORM_URL || "";

const steps = ["step1", "step2", "step3"];

const PioneersSection = () => {
  const { t, ready } = useTranslations();
  if (!ready) return null;

  return (
    <section id="pioneiros" className="border-t border-border/60 py-20 lg:py-28">
      <div className="mx-auto max-w-5xl px-4 text-center">
        <p className="font-heading text-xs uppercase tracking-widest text-primary">
          {t("pioneers.chips")}
        </p>
        <h2 data-reveal className="mt-3 text-3xl uppercase sm:text-4xl lg:text-5xl">{t("pioneers.title")}</h2>
        <p className="mt-3 font-display text-2xl uppercase tracking-wider text-accent text-glow-gold">
          {t("pioneers.tagline")}
        </p>
        <p className="mx-auto mt-5 max-w-2xl text-muted-foreground">{t("pioneers.subtitle")}</p>

        <div className="mt-10 grid gap-4 text-left sm:grid-cols-3">
          {steps.map((step, i) => (
            <div key={step} data-reveal style={{ "--delay": `${i * 0.12}s` }} className="glass-card p-6">
              <p className="font-heading text-sm uppercase tracking-wider text-primary">
                {t(`pioneers.${step}Title`)}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">{t(`pioneers.${step}Text`)}</p>
            </div>
          ))}
        </div>

        {BREVO_FORM_URL && (
          <div data-reveal className="glass-card mx-auto mt-10 max-w-xl overflow-hidden p-2">
            <iframe
              src={BREVO_FORM_URL}
              title={t("pioneers.formTitle")}
              className="block h-[420px] w-full border-0"
              loading="lazy"
            />
          </div>
        )}

        <a
          href={ZEALY_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-10 inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 text-sm font-bold uppercase tracking-wider text-accent-foreground transition-colors hover:bg-accent/90"
          style={{ boxShadow: "var(--shadow-gold)" }}
        >
          {BREVO_FORM_URL ? t("pioneers.questsButton") : t("pioneers.button")}{" "}
          <ExternalLink className="size-4" />
        </a>
        <p className="mx-auto mt-4 max-w-2xl text-xs text-muted-foreground">{t("pioneers.note")}</p>
      </div>
    </section>
  );
};

export default PioneersSection;
