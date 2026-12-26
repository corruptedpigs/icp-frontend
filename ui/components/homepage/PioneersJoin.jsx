"use client";

import { ExternalLink } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "../../../app/components/LanguageContext";

const ZEALY_URL =
  process.env.NEXT_PUBLIC_ZEALY_URL || "https://zealy.io/cw/cpigssatiresquad/questboard";
const BREVO_FORM_URL = process.env.NEXT_PUBLIC_BREVO_FORM_URL || "";

const steps = ["step1", "step2", "step3"];
// Names are in the translations, under pioneers.tiers.
const tiers = ["piglet", "pig", "hog", "boar", "orc", "cpig"];

// The three steps, the six ranks and the way to the quests.
export default function PioneersJoin({ guide }) {
  const { t } = useTranslations();

  return (
    <div id="cleitoes" className="scroll-mt-24">
        <h3 data-reveal className="mt-14 text-2xl uppercase text-accent text-glow-gold sm:text-3xl">
          {t("pioneers.airdrop")}
        </h3>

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


        <div className="mt-20 grid grid-cols-3 gap-x-4 gap-y-12 sm:grid-cols-6">
          {tiers.map((tier, i) => (
            <div key={tier} data-reveal style={{ "--delay": `${i * 0.12}s` }} className="glass-card p-3">
              {/* The figure is shown whole, over the card and past its edges. */}
              <div className="relative z-10 -mx-[14%] -mt-12 aspect-[255/272]">
                <Image
                  src={`/images/backers/${tier}.png`}
                  alt={t(`pioneers.tiers.${tier}`)}
                  fill
                  className="object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.6)]"
                  sizes="(max-width: 768px) 33vw, 10vw"
                />
              </div>
              <p className="mt-2 font-heading text-[0.65rem] uppercase tracking-widest text-muted-foreground">
                {t(`pioneers.tiers.${tier}`)}
              </p>
            </div>
          ))}
        </div>

        <a
          href={ZEALY_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-10 inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 text-sm font-bold uppercase tracking-wider text-accent-foreground transition-colors hover:bg-accent/90"
          style={{ boxShadow: "var(--shadow-gold)" }}
        >
          {t("pioneers.questsButton")}{" "}
          <ExternalLink className="size-4" />
        </a>
        {guide && <p className="mx-auto mt-6 max-w-2xl text-sm font-bold text-foreground">{guide}</p>}
        <p className="mx-auto mt-4 max-w-2xl text-xs text-foreground">{t("pioneers.note")}</p>
    </div>
  );
}
