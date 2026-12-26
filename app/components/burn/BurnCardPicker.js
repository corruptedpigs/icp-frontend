"use client";

import Image from "next/image";
import { useTranslations } from "../LanguageContext";
import { cardKey, interpolate } from "../../utils/burn";

/** Single-select grid of the wallet's burnable cards. */
export default function BurnCardPicker({ cards, selectedKey, onSelect, disabled = false }) {
  const { t } = useTranslations();

  return (
    <div role="radiogroup" aria-label={t("burnPage.step1")} className="flex flex-wrap justify-center gap-4 sm:justify-start">
      {cards.map((card) => {
        const key = cardKey(card);
        const selected = key === String(selectedKey);
        return (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={selected}
            data-testid={`burn-card-${key}`}
            disabled={disabled}
            onClick={() => onSelect(key)}
            className={[
              "relative h-48 w-32 overflow-hidden rounded-xl border-2 bg-black transition-all duration-200",
              "disabled:cursor-not-allowed disabled:opacity-60",
              selected
                ? "-translate-y-2 border-orange-500 ring-4 ring-orange-500/70 shadow-[0_0_30px_rgba(255,120,0,0.7)]"
                : "border-gray-700 hover:-translate-y-1 hover:border-orange-400/60",
            ].join(" ")}
          >
            {(card.thumbnail || card.image) && (
              <Image src={card.thumbnail || card.image} fill className="object-contain" alt={card.name || "NFT"} sizes="128px" />
            )}
            <span className="absolute left-1 top-1 rounded bg-black/70 px-1.5 py-0.5 font-mono text-[10px] text-purple-100">
              {interpolate(t("burnPage.token"), { id: card.tokenId })}
            </span>
            {selected && (
              <span className="absolute right-1 top-1 rounded bg-orange-500 px-1.5 py-0.5 font-heading text-[10px] uppercase text-black">
                {t("burnPage.selected")}
              </span>
            )}
            {card.burnPower !== null && card.burnPower !== undefined && (
              <span className="absolute bottom-1 left-1/2 -translate-x-1/2 rounded-full border border-yellow-400/40 bg-black/70 px-2 py-0.5 text-sm font-bold text-yellow-400">
                🔥 {card.burnPower}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
