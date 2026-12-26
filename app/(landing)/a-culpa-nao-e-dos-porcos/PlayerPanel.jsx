"use client";

import { useEffect, useRef, useState } from "react";

import { useTranslations } from "../../../app/components/LanguageContext";
import SidePanel from "./SidePanel";

// Mockup of a round seen by one player: the story and the latest moves on the
// left, their own card and the choice of action on the right. Nothing is sent.
const ME = { seat: 4, key: "clareza" };
const ACTIONS = ["investigate", "vote"];
const SEATS = Array.from({ length: 12 }, (_, i) => i + 1).filter((seat) => seat !== ME.seat);
const NEWS = ["vote", "night", "out"];

const heading = "text-xs font-black uppercase tracking-wider text-accent";
const choice = (on) =>
  `rounded-lg border font-bold text-foreground transition-colors ${on ? "border-accent bg-accent/25" : "border-border bg-card/30 hover:border-accent"}`;

const PlayerPanel = () => {
  const { t } = useTranslations();
  const [action, setAction] = useState(ACTIONS[0]);
  const [target, setTarget] = useState(null);
  const [done, setDone] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const oink = useRef(null);

  // One short grunt, cut from the long one of the carousel.
  const enlarge = () => {
    oink.current ??= new Audio("/sounds/oink-short.mp3");
    oink.current.currentTime = 0;
    // Stays silent if the browser refuses to play it.
    oink.current.play()?.catch(() => {});
    setZoomed(true);
  };

  useEffect(() => {
    if (!zoomed) return undefined;
    const close = (event) => event.key === "Escape" && setZoomed(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [zoomed]);

  // Changing either choice asks for a new confirmation.
  const pick = (set, value) => {
    set(value);
    setDone(false);
  };

  return (
    <>
      <SidePanel>
        <h2 className={heading}>{t("pigsFault.player.round")}</h2>
        <p className="mt-2 text-sm font-bold text-foreground">{t("pigsFault.player.loreTitle")}</p>
        <p className="mt-1 text-xs leading-relaxed text-foreground">{t("pigsFault.player.lore")}</p>

        <h2 className={`mt-4 ${heading}`}>{t("pigsFault.player.news")}</h2>
        <ul className="mt-2 space-y-1">
          {NEWS.map((key) => (
            <li key={key} className="rounded-lg border border-border bg-card/30 px-2 py-1 text-[11px] text-foreground">
              {t(`pigsFault.player.events.${key}`)}
            </li>
          ))}
        </ul>
      </SidePanel>

      <SidePanel right>
        <h2 className={heading}>
          {t("pigsFault.player.card")} · CPig {ME.seat}
        </h2>
        <button
          type="button"
          title={t("pigsFault.player.enlarge")}
          onClick={enlarge}
          className="mx-auto mt-2 block w-4/5 cursor-zoom-in rounded-xl transition hover:scale-105"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/cards/large/${ME.key}.webp`}
            alt={t(`pigsFault.cards.${ME.key}`)}
            className="h-auto w-full rounded-xl shadow-2xl"
          />
        </button>

        <div className="mt-3 rounded-lg border border-border bg-card/30 p-2">
          <h2 className={heading}>{t("pigsFault.player.choose")}</h2>
          <div className="mt-2 grid grid-cols-2 gap-1">
            {ACTIONS.map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={action === key}
                onClick={() => pick(setAction, key)}
                className={`py-1 text-xs ${choice(action === key)}`}
              >
                {t(`pigsFault.player.actions.${key}`)}
              </button>
            ))}
          </div>

          <p className="mt-2 text-[11px] text-foreground">{t("pigsFault.player.target")}</p>
          <div className="mt-1 grid grid-cols-4 gap-1">
            {SEATS.map((seat) => (
              <button
                key={seat}
                type="button"
                aria-label={`CPig ${seat}`}
                aria-pressed={target === seat}
                onClick={() => pick(setTarget, seat)}
                className={`py-1 text-xs ${choice(target === seat)}`}
              >
                {seat}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={!target || done}
            onClick={() => setDone(true)}
            className="mt-2 w-full rounded-lg bg-primary py-1.5 text-xs font-black uppercase tracking-wider text-white transition hover:brightness-110 disabled:opacity-50"
          >
            {t(`pigsFault.player.${done ? "confirmed" : "confirm"}`)}
          </button>
        </div>
      </SidePanel>

      {/* Outside the panel, whose blur would otherwise hold it inside. */}
      {zoomed && (
        <button
          type="button"
          autoFocus
          aria-label={t("pigsFault.player.close")}
          onClick={() => setZoomed(false)}
          className="fixed inset-0 z-[100] flex cursor-zoom-out items-center justify-center bg-black/75 backdrop-blur-sm"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/cards/large/${ME.key}.webp`}
            alt={t(`pigsFault.cards.${ME.key}`)}
            className="h-[85svh] max-w-[92vw] rounded-2xl object-contain shadow-2xl"
          />
        </button>
      )}
    </>
  );
};

export default PlayerPanel;
