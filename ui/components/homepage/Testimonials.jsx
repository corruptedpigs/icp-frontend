"use client";

import { UserRound } from "lucide-react";
import { useTranslations } from "../../../app/components/LanguageContext";

// Placeholders until real associations send theirs: the people and the
// organisations are invented, the faces are AI generated (nobody real), and
// every card says it is an example. For a real one, put its photo in PHOTOS
// and drop the tag.
const PHOTOS = ["/testimonials/maria.jpg", "/testimonials/joao.jpg", "/testimonials/rita.jpg"];

export default function Testimonials() {
  const { t } = useTranslations();
  const items = t("testimonials.items");

  return (
    <ul className="mt-14 hidden gap-6 md:grid md:grid-cols-3">
      {items.map(({ name, org, text }, i) => (
        <li key={name} data-reveal style={{ "--delay": `${i * 0.12}s` }} className="glass-card flex flex-col items-center gap-4 p-6 text-center">
          <span className="rounded-full border border-dashed border-accent/70 px-3 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-accent">
            {t("testimonials.tag")}
          </span>
          {PHOTOS[i] ? (
            <img src={PHOTOS[i]} alt="" className="size-20 rounded-full border-2 border-accent object-cover" />
          ) : (
            <span className="flex size-20 items-center justify-center rounded-full border-2 border-accent/70 bg-background/60" aria-hidden="true">
              <UserRound className="size-10 text-muted-foreground" />
            </span>
          )}
          <blockquote className="flex-1 text-sm text-foreground">“{text}”</blockquote>
          <p>
            <span className="block font-heading text-sm uppercase tracking-wider text-accent">{name}</span>
            <span className="block text-xs text-muted-foreground">{org}</span>
          </p>
        </li>
      ))}
    </ul>
  );
}
