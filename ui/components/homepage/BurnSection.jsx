"use client";

import { useState } from "react";
import { Flame } from "lucide-react";
import { useTranslations } from "../../../app/components/LanguageContext";
import Tokenomics from "./Tokenomics";

const COINKS_PER_CARD = 250;

const BurnSection = () => {
  const { t, ready } = useTranslations();
  const [cards, setCards] = useState(3);
  const [assoc, setAssoc] = useState(null);
  const [burning, setBurning] = useState(false);

  if (!ready) return null;

  const associations = t("burn.associations");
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

  return (
    <section id="burn" className="relative overflow-hidden border-t border-border/60 pb-40 pt-20 lg:pb-72 lg:pt-28">
      {/* Anchored to the bottom at its own shape, so the coins show below the cards.
          The mask softens its top edge wherever it falls in the section. */}
      <div
        className="absolute bottom-0 left-1/2 aspect-[1672/941] w-[max(100%,56rem)] -translate-x-1/2 bg-cover"
        style={{
          backgroundImage: "url(/burn-bg.webp)",
          maskImage: "linear-gradient(to bottom, transparent, black 30%)",
        }}
        aria-hidden="true"
      />
      {/* Fades the image's top edge into the page. */}
      <div
        className="absolute inset-0"
        style={{ background: "linear-gradient(180deg, #0d0b14 25%, rgba(13,11,20,0.35) 55%, rgba(13,11,20,0.05))" }}
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-7xl px-4">
        <h2 data-reveal className="text-3xl uppercase sm:text-4xl lg:text-5xl">{t("burn.title")}</h2>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <div className="space-y-6">
            <div data-reveal className="glass-card grid gap-6 p-8 sm:grid-cols-[1fr_7rem] sm:items-center">
              <div>
                <h3 className="text-2xl uppercase">{t("burn.leftTitle")}</h3>
                <p className="mt-4 text-sm text-muted-foreground">{t("burn.leftText")}</p>
              </div>
              <img
                src="/coin.png"
                alt="$COINK"
                loading="lazy"
                width={256}
                height={256}
                className="animate-float mx-auto w-28"
                style={{ filter: "drop-shadow(0 0 22px rgba(255,194,45,0.55))" }}
              />
            </div>

            <div data-reveal className="glass-card p-8">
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

          <Tokenomics />
        </div>
      </div>
    </section>
  );
};

export default BurnSection;
