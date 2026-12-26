"use client";

import { ExternalLink, Swords, Search } from "lucide-react";
import Image from "next/image";
import CardCarousel from "./CardCarousel";
import { changeView } from "./ViewCurtain";
import { isPhone, useIsPhone } from "./useIsPhone";
import { useTranslations } from "../../../app/components/LanguageContext";

const GamesSection = () => {
  const { t, ready } = useTranslations();
  const phone = useIsPhone();
  if (!ready) return null;

  const games = [
    {
      tag: t("games.card1.tag"),
      title: t("games.card1.title"),
      text: t("games.card1.text"),
      cta: t("games.card1.cta"),
      image: "/not-the-pigs-fault.png",
      // Phones still open the game where it is hosted.
      href: phone ? "https://pigs-blame-game.base44.app/" : "/a-culpa-nao-e-dos-porcos",
      Icon: Search,
    },
    {
      tag: t("games.card2.tag"),
      title: t("games.card2.title"),
      text: t("games.card2.text"),
      cta: t("games.card2.cta"),
      image: "/cpigs-card-back.png",
      href: "/games",
      Icon: Swords,
    },
  ];

  return (
    <section id="jogos" className="relative pb-40 pt-6 lg:pb-64 lg:pt-10">
      {/* Anchored to the bottom, so the hoofprints always show. */}
      <div
        className="games-bg absolute inset-0"
        aria-hidden="true"
      />
      <div className="games-content relative mx-auto max-w-7xl px-4">
        <CardCarousel />
        <h2 id="jogos-titulo" data-reveal className="scroll-mt-28 max-w-4xl text-balance text-3xl uppercase leading-tight sm:text-4xl lg:text-5xl">
          {t("games.title")}
        </h2>
        <div data-reveal className="mt-8 grid max-w-4xl gap-4 text-muted-foreground md:grid-cols-2">
          <p>{t("games.intro")}</p>
          <p>{t("games.intro2")}</p>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          {games.map((g, i) => (
            <article
              key={g.title}
              data-reveal
              style={{ "--delay": `${i * 0.12}s` }}
              className="glass-card group grid gap-6 p-6 sm:grid-cols-[10rem_1fr]"
            >
              <div className="relative w-full aspect-square overflow-hidden rounded-xl border border-accent/25">
                <Image
                  src={g.image}
                  alt={g.title}
                  fill
                  className="object-contain transition-transform duration-500 group-hover:-translate-y-1"
                  sizes="(max-width: 768px) 100vw, 10rem"
                />
              </div>
              <div className="flex flex-col">
                <span className="inline-flex w-fit items-center gap-2 rounded-full border border-accent/40 px-3 py-1 text-xs uppercase tracking-widest text-accent">
                  <g.Icon className="size-3.5" /> {g.tag}
                </span>
                <h3 className="mt-4 text-2xl uppercase">{g.title}</h3>
                <p className="mt-3 text-sm text-muted-foreground">{g.text}</p>
                <a
                  href={g.href}
                  onClick={(e) => {
                    // The game views are part of the site: go there through the portal.
                    if (!g.href.startsWith("/") || isPhone() || e.ctrlKey || e.metaKey || e.shiftKey) return;
                    if (changeView(g.href)) e.preventDefault();
                  }}
                  target={g.href.startsWith("http") ? "_blank" : undefined}
                  rel={g.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="mt-6 inline-flex w-fit items-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-bold uppercase tracking-wider text-accent-foreground transition-colors hover:bg-accent/90"
                >
                  {g.cta} <ExternalLink className="size-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>

      </div>
    </section>
  );
};

export default GamesSection;
