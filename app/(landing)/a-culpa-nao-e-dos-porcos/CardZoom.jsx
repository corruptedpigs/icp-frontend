"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";

import { useTranslations } from "../../../app/components/LanguageContext";
import ArtCard from "./ArtCard";
import { ART } from "./seats";
import Speech from "./Speech";

// The card in large. With an `owner` it is the card shown on the seat of that
// player, with its own art if it has one. Its pig says the `speech`, if any.
const Large = ({ card, owner, speech }) => {
  const { t } = useTranslations();

  return owner && ART[card] ? (
    <div className="relative aspect-[480/1028] h-[85svh] max-w-[92vw] drop-shadow-[0_0_2rem_rgba(0,0,0,0.85)] [container-type:inline-size]">
      <ArtCard card={card} owner={owner} />
      {speech && <Speech key={speech.key} card={card} line={speech.line} />}
    </div>
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/cards/large/${card}.webp`}
      alt={t(`pigsFault.cards.${card}`)}
      className="h-[85svh] max-w-[92vw] rounded-2xl object-contain shadow-2xl"
    />
  );
};

// The card in the centre of the window while the mouse is on its seat. It takes
// no pointer, so the mouse stays on the seat. It goes in the body, as the box of
// the table would otherwise hold it inside.
export const CardPreview = ({ card, owner, speech }) =>
  createPortal(
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center">
      <Large card={card} owner={owner} speech={speech} />
    </div>,
    document.body,
  );

// A card filling the window, until a click or Escape.
const CardZoom = ({ card, owner, speech, onClose }) => {
  const { t } = useTranslations();

  // One short grunt, cut from the long one of the carousel.
  useEffect(() => {
    // Stays silent if the browser refuses to play it.
    new Audio("/sounds/oink-short.mp3").play()?.catch(() => {});
  }, []);

  useEffect(() => {
    const close = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [onClose]);

  // In the body, as the box of the table would otherwise hold it inside.
  return createPortal(
    <button
      type="button"
      autoFocus
      aria-label={t("pigsFault.player.close")}
      onClick={onClose}
      className="fixed inset-0 z-[100] flex cursor-zoom-out items-center justify-center bg-black/75 backdrop-blur-sm"
    >
      <Large card={card} owner={owner} speech={speech} />
    </button>,
    document.body,
  );
};

export default CardZoom;
