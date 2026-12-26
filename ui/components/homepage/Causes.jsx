"use client";

import { HeartHandshake, Play } from "lucide-react";
import { useTranslations } from "../../../app/components/LanguageContext";

// Placeholders until real organisations send their pictures and clips: the
// organisations are the invented ones of the testimonials and every card says
// it is an example. The photos are CC0 from Wikimedia Commons ("Russian
// Lunch", "Picography dog looking out window", "Colored Pencils (Unsplash)"),
// none of them of these organisations. `video` only shows where a clip will play.
const MEDIA = [
  { image: "/causes/refeicoes.jpg" },
  { image: "/causes/abrigo.jpg", video: true },
  { image: "/causes/oficinas.jpg" },
];

export default function Causes() {
  const { t } = useTranslations();
  const items = t("causes.items");

  return (
    <div className="mt-20">
      <h2 data-reveal className="flex items-center justify-center gap-3 text-center text-3xl uppercase [text-shadow:0_2px_12px_rgba(13,11,20,0.95)] sm:text-4xl">
        <HeartHandshake className="size-8 text-accent" aria-hidden="true" /> {t("causes.title")}
      </h2>
      <p data-reveal className="mx-auto mt-4 max-w-2xl text-center text-foreground [text-shadow:0_1px_3px_rgba(13,11,20,0.95)]">
        {t("causes.subtitle")}
      </p>

      <ul className="mt-10 grid gap-6 md:grid-cols-3">
        {items.map(({ org, text }, i) => (
          <li key={org} data-reveal data-donate style={{ "--delay": `${i * 0.12}s` }} className="glass-card overflow-hidden">
            <div className="relative aspect-[8/5]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={MEDIA[i].image} alt="" loading="lazy" className="h-full w-full object-cover" />
              {MEDIA[i].video && (
                <span className="absolute inset-0 m-auto flex size-14 items-center justify-center rounded-full bg-background/70 text-accent" aria-hidden="true">
                  <Play className="size-6 fill-current" />
                </span>
              )}
              <span className="absolute left-3 top-3 rounded-full border border-dashed border-accent/70 bg-background/80 px-3 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-accent">
                {t("testimonials.tag")}
              </span>
            </div>
            <div className="p-6 text-center">
              <h3 className="font-heading text-sm uppercase tracking-wider text-accent">{org}</h3>
              <p className="mt-3 text-sm text-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
