"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Testimonials from "./Testimonials";
import { Flame, X } from "lucide-react";
import { useTranslations } from "../../../app/components/LanguageContext";

const COINKS_PER_CARD = 250;

const BurnSection = () => {
  const { t, ready } = useTranslations();
  const [cards, setCards] = useState(3);
  const [assoc, setAssoc] = useState(null);
  const [burning, setBurning] = useState(false);
  const popup = useRef(null);

  if (!ready) return null;

  const associations = t("burn.associations");
  const tokenItems = t("burn.tokenItems");
  const coinks = cards * COINKS_PER_CARD;
  const selectedAssoc = assoc || (Array.isArray(associations) ? associations[0] : "");

  const burn = () => {
    setBurning(true);
    window.setTimeout(() => {
      setBurning(false);
      const msg = String(t("burn.simDone"))
        .replace("{coinks}", coinks)
        .replace("{assoc}", selectedAssoc);
      alert(msg);
    }, 900);
  };

  // Shown as a card on wider screens and in a popup on phones. Only the card has
  // the scroll animations, which never run inside a closed popup.
  const oinknomics = (animated) => (
    <>
      <h3 className="text-2xl uppercase">
        <span className="text-accent">Coink</span>nomics
      </h3>
      <p className="mt-3 text-sm text-muted-foreground">{t("burn.tokenText")}</p>

      <ul className="mt-8 space-y-5">
        {(Array.isArray(tokenItems) ? tokenItems : []).map((item, i) => (
          <li key={item.label} data-reveal={animated || undefined} style={{ "--delay": `${i * 0.12}s` }}>
            <div className="flex items-baseline justify-between gap-4">
              <span className="font-semibold">{item.label}</span>
              <span className="font-display text-xl text-accent"><span data-count={animated || undefined}>{item.value}</span>%</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
              <div
                data-fill={animated || undefined}
                className="h-full rounded-full"
                style={{ width: `${item.value}%`, backgroundImage: "var(--gradient-heat)" }}
              />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{item.note}</p>
          </li>
        ))}
      </ul>
    </>
  );

  const coin = (
    <img
      src="/coin.png"
      alt="$COINK"
      loading="lazy"
      width={256}
      height={256}
      className="mx-auto w-36"
      style={{ filter: "drop-shadow(0 0 22px rgba(255,194,45,0.55))" }}
    />
  );

  return (
    <section id="burn" className="relative border-t border-border/60 pb-40 pt-20 lg:pb-24 lg:pt-20">
      {/* Anchored to the bottom, so the market shows beside and below the cards. */}
      <div className="burn-market absolute inset-x-0 bottom-0" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-4">
        <h2 id="burn-titulo" data-reveal className="scroll-mt-44 text-3xl uppercase [text-shadow:0_2px_12px_rgba(13,11,20,0.95)] sm:text-4xl lg:text-5xl">{t("burn.title")}</h2>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <div className="space-y-6">
            <div data-reveal className="glass-card grid gap-6 p-8 sm:grid-cols-[1fr_9rem] sm:items-center">
              <div>
                <h3 className="text-2xl uppercase">{t("burn.leftTitle")}</h3>
                <p className="mt-4 text-sm text-muted-foreground">{t("burn.leftText")}</p>
              </div>
              {/* On phones the coin opens the popup. */}
              <button
                type="button"
                onClick={() => popup.current.showModal()}
                aria-label={t("burn.tokenTitle")}
                aria-haspopup="dialog"
                className="mx-auto md:hidden"
              >
                {coin}
              </button>
              <div className="hidden md:block">{coin}</div>
            </div>

            <div data-reveal data-ham className="glass-card p-8">
              <h4 className="flex items-center gap-2 font-display text-xl uppercase">
                <Flame className="size-5 text-primary" /> {t("burn.simTitle")}
              </h4>

              <div className="mt-6">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{t("burn.simCards")}</span>
                  <span className="font-display text-2xl text-accent">{cards}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={12}
                  step={1}
                  value={cards}
                  onChange={(e) => setCards(Number(e.target.value))}
                  className="mt-3 w-full accent-accent"
                />
              </div>

              <div className="mt-6">
                <p className="text-sm text-muted-foreground">{t("burn.simAssoc")}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(Array.isArray(associations) ? associations : []).map((a) => (
                    <button
                      key={a}
                      onClick={() => setAssoc(a)}
                      className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
                        selectedAssoc === a
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-border text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {a}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex items-end justify-between rounded-xl border border-border bg-background/60 p-4">
                <span className="text-sm text-muted-foreground">{t("burn.simResult")}</span>
                <span className="font-display text-3xl text-primary">{coinks}</span>
              </div>

              <button
                onClick={burn}
                disabled={burning}
                className="mt-5 w-full rounded-lg bg-primary py-3 font-heading text-sm font-bold uppercase tracking-wider text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                <Flame className={`inline size-4 ${burning ? "animate-pulse" : ""}`} /> {t("burn.simSend")}
              </button>
              <p className="mt-3 text-xs text-muted-foreground">{t("burn.simNote")}</p>
            </div>
          </div>

          <div data-reveal className="glass-card hidden p-8 md:block">
            {oinknomics(true)}
          </div>
        </div>

        {/* How to get COINKs; larger screens only. */}
        <div data-reveal className="mx-auto mt-16 hidden max-w-3xl text-center [text-shadow:0_1px_3px_rgba(13,11,20,0.95)] md:block">
          <h3 className="text-2xl uppercase sm:text-3xl">
            <span aria-hidden="true">🪙 </span>{t("burn.coinkTitle")}
          </h3>
          <p className="mt-4 text-foreground">{t("burn.coinkText")}</p>
          <Link
            href="/swap"
            className="mt-8 inline-flex items-center rounded-lg bg-accent px-6 py-3 text-sm font-bold uppercase tracking-wider text-accent-foreground [text-shadow:none] transition-colors hover:bg-accent/90"
            style={{ boxShadow: "var(--shadow-gold)" }}
          >
            {t("burn.coinkCta")}
          </Link>
        </div>

        <Testimonials />
      </div>

      {/* Closes with the button, Escape or a tap outside. */}
      <dialog
        ref={popup}
        aria-label={t("burn.tokenTitle")}
        onClick={(e) => { if (e.target === popup.current) popup.current.close(); }}
        className="m-auto max-h-[85vh] w-[min(92vw,32rem)] rounded-2xl border border-border bg-background p-0 text-foreground backdrop:bg-black/80"
      >
        <div className="relative p-6">
          <button
            type="button"
            onClick={() => popup.current.close()}
            aria-label={t("manual.close")}
            className="absolute right-3 top-3 rounded-full p-2 text-muted-foreground hover:text-foreground"
          >
            <X className="size-5" />
          </button>
          {oinknomics(false)}
        </div>
      </dialog>
    </section>
  );
};

export default BurnSection;
