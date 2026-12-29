"use client";

/* eslint-disable @next/next/no-img-element */
import { useTranslations } from "../../../app/components/LanguageContext";
import { ART, CUT } from "./seats";

// Where each art leaves room for the words: the line that names the card, and
// the box under it. `pure` is for the cards of the pure, which have their own
// frame.
const BOXES = {
  inveja: { line: "inset-x-[11%] top-[51.3%] h-[4.6%] text-[7.2cqw]", body: "top-[59%]" },
  ira: { line: "inset-x-[23%] top-[10.7%] h-[3.3%] text-[5.6cqw]", body: "top-[56%]" },
  gula: { line: "inset-x-[23%] top-[10.7%] h-[3.3%] text-[5.6cqw]", body: "top-[58%]" },
  frugalidade: { line: "inset-x-[13%] top-[60.2%] h-[5%] text-[6.6cqw]", body: "top-[68%]", pure: true },
};

// A card whose art fills a whole seat, with its words written over its empty
// boxes. The box at the top takes the name of the player, `owner`: on the table
// it is written with the other names, so it is only given for the card in large.
// Sizes are in cqw, so they follow the card.
const ArtCard = ({ card, owner }) => {
  const { t } = useTranslations();
  const { line, body, pure } = BOXES[card];
  // Only the cards that start by choosing have one.
  const action = t(`pigsFault.art.${card}.action`);
  const size = owner ? "text-[7.5cqw]" : "text-[8.8cqw]";

  return (
    <div className="relative h-full w-full text-center text-[#3b2411] [container-type:inline-size]">
      <img src={ART[card]} alt="" className="absolute inset-0 h-full w-full" style={pure ? CUT : undefined} />
      {/* The frame tells the role: that of the pure replaces the one in the art. */}
      {pure && <img src="/pigs-fault/frame-pure.webp" alt="" className="absolute inset-0 h-full w-full" />}
      {owner && <p className="absolute inset-x-[14%] top-[4.5%] flex h-[5.4%] items-center justify-center text-[8cqw] font-black leading-none">{owner}</p>}
      <p className={`absolute flex items-center justify-center whitespace-nowrap font-black leading-none ${line}`}>
        {t(`pigsFault.cards.${card}`)}
      </p>
      <div className={`absolute inset-x-[13%] bottom-[7%] flex flex-col items-center justify-center ${body}`}>
        <div className="-mx-[2cqw] flex flex-col items-center gap-[4cqw] leading-tight text-[#1f0f04]">
          {action && <p className={`font-black ${size}`}>{action}</p>}
          <p className={`text-balance font-bold ${size}`}>{t(`pigsFault.art.${card}.effect`)}</p>
        </div>
      </div>
    </div>
  );
};

export default ArtCard;
