"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "../../../app/components/LanguageContext";
import { changeView } from "./ViewCurtain";
import GLOSSARY from "./glossary";
import CommunityJoin from "./CommunityJoin";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

// "Ética" is filed under E.
const initial = (word) => word.normalize("NFD")[0].toUpperCase();

const linkClass = "inline-flex items-center gap-1.5 text-base text-foreground transition-colors hover:text-accent";

const plain = (e) => !(e.ctrlKey || e.metaKey || e.shiftKey);

const Hoof = () => (
  <svg viewBox="0 0 24 28" className="mx-auto h-4 w-4 text-accent" fill="currentColor" aria-hidden="true">
    <path d="M10.6 3C6 5.5 2.2 12.5 2.6 19c.3 4.2 3.6 6 6 4.6 2.2-1.3 2.4-4.6 2.3-8.2-.1-4.4-.1-8.6-.3-12.4Z" />
    <path d="M13.4 3c4.6 2.5 8.4 9.5 8 16-.3 4.2-3.6 6-6 4.6-2.2-1.3-2.4-4.6-2.3-8.2.1-4.4.1-8.6.3-12.4Z" />
  </svg>
);

// The foot of the page on larger screens: choose a letter, get its words.
export default function GlossaryFooter() {
  const { t, locale } = useTranslations();
  const [letter, setLetter] = useState("C");
  const column = locale === "pt" ? 0 : 1;
  const words = GLOSSARY.map((entry) => ({ word: entry[column], target: entry[2] }))
    .sort((a, b) => a.word.localeCompare(b.word, locale));
  const used = new Set(words.map(({ word }) => initial(word)));
  const chosen = words.filter(({ word }) => initial(word) === letter);

  const goToSection = (e, { id, view }) => {
    if (!plain(e)) return;
    const section = document.getElementById(id);
    if (section) {
      e.preventDefault();
      section.scrollIntoView({ behavior: "smooth" });
    } else if (changeView(`${view}#${id}`)) e.preventDefault();
  };

  const entry = ({ word, target }) => {
    if (!target) {
      return (
        <span className="inline-flex items-center gap-2 text-base text-muted-foreground">
          {word}
          <span className="text-[0.6rem] uppercase tracking-wider text-accent/70">{t("footer.soon")}</span>
        </span>
      );
    }
    if (target.url) {
      return (
        <a href={target.url} target="_blank" rel="noopener noreferrer" className={linkClass}>
          {word} <ArrowUpRight className="size-3.5 opacity-60" />
        </a>
      );
    }
    if (target.id) {
      return (
        <a href={`${target.view}#${target.id}`} onClick={(e) => goToSection(e, target)} className={linkClass}>
          {word}
        </a>
      );
    }
    return (
      <Link href={target.page} onClick={(e) => { if (plain(e) && changeView(target.page)) e.preventDefault(); }} className={linkClass}>
        {word}
      </Link>
    );
  };

  return (
    <footer className="bg-background/50 backdrop-blur-[6px] [text-shadow:0_1px_3px_rgba(13,11,20,0.9)] [.light_&]:[text-shadow:none]">
      <div className="mx-auto max-w-7xl px-4 pt-14">
        <h2 className="text-center text-3xl uppercase">{t("footer.az")}</h2>

        <div className="mt-6 flex flex-wrap justify-center gap-1">
          {ALPHABET.map((item) => (
            <button
              key={item}
              type="button"
              disabled={!used.has(item)}
              aria-pressed={item === letter}
              onClick={() => setLetter(item)}
              className={`w-8 xl:w-9 pt-1 font-heading text-lg transition-colors disabled:cursor-default disabled:opacity-25 ${
                item === letter ? "text-accent" : "text-foreground/80 enabled:hover:text-primary"
              }`}
            >
              {item}
              <span className={`mt-1 block h-4 ${item === letter ? "" : "invisible"}`}><Hoof /></span>
            </button>
          ))}
        </div>

        <ul className="mt-8 grid min-h-[9rem] content-start gap-x-8 gap-y-3 text-center sm:grid-cols-3 lg:grid-cols-4">
          {chosen.map((item) => <li key={item.word}>{entry(item)}</li>)}
        </ul>

        <div className="mt-2">
          <CommunityJoin buttonsOnly />
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 py-6 text-xs text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} CPigs. {t("footer.rights")}</p>
          <p className="flex gap-4">
            {["privacy", "terms"].map((key) => (
              <span key={key}>
                {t(`footer.${key}`)} <span className="uppercase text-accent/70">· {t("footer.soon")}</span>
              </span>
            ))}
          </p>
        </div>
      </div>
    </footer>
  );
}
