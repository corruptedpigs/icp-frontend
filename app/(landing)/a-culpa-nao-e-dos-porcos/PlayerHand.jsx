"use client";

import { useState } from "react";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";

import { useTranslations } from "../../../app/components/LanguageContext";
import CardZoom from "./CardZoom";
import RoundStory from "./RoundStory";
import TurnSwitch from "./TurnSwitch";
import { FIRST_ROUND, LAST_ROUND, NAMES } from "./seats";

// The middle of the table, between the two blocks of seats; on narrow windows it
// sits under the picture. At the top, in one line, day or night and, only to
// test the mockup, a button to go from an invented player of one side to one of
// the other, and a counter to go from one round to another. Then the story of
// the round and, at the foot, the
// name of the player's card, which opens it in large, over their choice of
// action. Nothing is sent.
const step = "rounded-full p-1 transition-colors hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent md:p-[0.2cqw]";

// On the wide window it sits in the table, so sizes follow it.
const heading = "text-xs font-black uppercase tracking-wider text-accent md:text-[length:max(9px,1.05cqw)]";
const small = "md:text-[length:max(9px,1cqw)]";
const choice = (on) =>
  `rounded-lg border py-1 text-xs font-bold text-foreground transition-colors md:py-[0.2cqw] ${small} ${on ? "border-accent bg-accent/25" : "border-border bg-card/30 hover:border-accent"}`;

const PlayerHand = ({ hand, corrupt, onCorruptChange, round, onRoundChange, night, onNightChange }) => {
  const { t } = useTranslations();
  const { me, action, setAction, target, done, targets, isDone, pick, confirm } = hand;
  const [zoomed, setZoomed] = useState(false);
  return (
    <>
      <div className="px-2 py-2 md:absolute md:bottom-[3%] md:group-data-[full=true]/room:bottom-[4.5rem] md:left-[40.3%] md:top-[4%] md:flex md:w-[19.4%] md:flex-col md:gap-[0.8cqw] md:p-0 md:text-center">
        {/* Over the smoke of the night. */}
        <div className="relative z-40 mb-2 flex w-max shrink-0 self-center max-md:mx-auto items-stretch gap-2 md:mb-0 md:gap-[0.4cqw]">
          <TurnSwitch night={night} onChange={onNightChange} />
          {/* One button for both sides: it says which one is on show. */}
          <button
            type="button"
            title={t("pigsFault.test.switch")}
            onClick={() => onCorruptChange(!corrupt)}
            className={`whitespace-nowrap rounded-full border-2 border-amber-500/80 px-3 py-1.5 text-xs font-black uppercase tracking-wider transition hover:brightness-110 md:px-[0.8cqw] md:py-[0.35cqw] ${small} ${corrupt ? "bg-red-600 text-white" : "bg-amber-400 text-black"}`}
          >
            {t(`pigsFault.test.${corrupt ? "corrupt" : "pure"}`)}
          </button>
          <div className={`flex items-center gap-1 rounded-full border-2 border-amber-500/80 bg-black/80 px-1 text-xs font-black uppercase tracking-wider text-amber-200 ${small}`}>
            <button type="button" aria-label={t("pigsFault.test.previous")} disabled={round === FIRST_ROUND} onClick={() => onRoundChange(round - 1)} className={step}>
              <ChevronLeft className="size-[1.3em]" />
            </button>
            <span aria-live="polite">{t("pigsFault.history.round").replace("{n}", round)}</span>
            <button type="button" aria-label={t("pigsFault.test.next")} disabled={round === LAST_ROUND} onClick={() => onRoundChange(round + 1)} className={step}>
              <ChevronRight className="size-[1.3em]" />
            </button>
          </div>
        </div>

        <div className="py-3 md:flex md:min-h-0 md:flex-1 md:flex-col md:overflow-y-auto md:py-0 md:[justify-content:safe_center]">
          <RoundStory round={round} />
        </div>

        <div className="md:flex md:min-h-0 md:flex-col md:items-center md:gap-[0.6cqw] md:overflow-y-auto">
          {/* The card stays out of sight until the player asks for it. */}
          <button
            type="button"
            title={t("pigsFault.player.enlarge")}
            onClick={() => setZoomed(true)}
            className={`mx-auto mt-2 block shrink-0 cursor-zoom-in rounded-full border border-amber-500/80 bg-black/80 px-3 py-1 text-xs text-amber-200 transition-colors hover:bg-amber-400 hover:text-black md:mt-0 md:px-[0.9cqw] md:py-[0.35cqw] ${small}`}
          >
            {t("pigsFault.player.youAre")} <span className="font-black">{t(`pigsFault.cards.${me.key}`)}</span>
          </button>

          <div className="mt-3 rounded-lg border border-border bg-card/30 p-2 md:mt-0 md:w-full md:shrink-0 md:border-0 md:bg-background/80 md:p-[0.6cqw]">
            <h2 className={heading}>{t("pigsFault.player.choose")}</h2>
            <div className="mt-2 grid grid-cols-2 gap-1 md:mt-[0.5cqw]">
              {me.actions.map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={action === key}
                  onClick={() => setAction(key)}
                  className={`flex items-center justify-center gap-1 ${choice(action === key)}`}
                >
                  {t(`pigsFault.player.actions.${key}`)}
                  {/* Already confirmed, also while the other one is open. */}
                  {isDone(key) && <Check aria-label={t("pigsFault.player.confirmed")} className="size-[1.2em] text-green-400" />}
                </button>
              ))}
            </div>

            <p className={`mt-2 text-[11px] text-foreground md:mt-[0.5cqw] ${small}`}>{t("pigsFault.player.target")}</p>
            <div className="mt-1 grid grid-cols-2 gap-1 md:gap-[0.3cqw]">
              {targets.map((seat) => (
                <button
                  key={seat}
                  type="button"
                  aria-pressed={target === seat}
                  onClick={() => pick(seat)}
                  className={`truncate px-0.5 ${choice(target === seat)}`}
                >
                  {NAMES[seat - 1]}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={!target || done}
              onClick={confirm}
              className={`mt-2 w-full rounded-lg bg-primary py-1.5 text-xs font-black uppercase tracking-wider text-white transition hover:brightness-110 disabled:opacity-50 md:mt-[0.5cqw] md:py-[0.45cqw] ${small}`}
            >
              {t(`pigsFault.player.${done ? "confirmed" : "confirm"}`)}
            </button>
          </div>
        </div>
      </div>

      {zoomed && <CardZoom card={me.key} onClose={() => setZoomed(false)} />}
    </>
  );
};

export default PlayerHand;
