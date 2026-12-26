"use client";

import { useState } from "react";

import { useTranslations } from "../../../app/components/LanguageContext";
import SidePanel from "./SidePanel";

// Mockup of a round seen by the host: who holds which card and what each one did
// with it. Names and moves are invented.
// `choice` is what the player has already done this round: the seat they picked,
// "power" or "nothing". Those still to play have none.
const player = (seat, nick, key, choice, card = `/pigs-fault/${key}.webp`) => ({ seat, nick, key, choice, card });

// The two panels, left and right, and the groups listed in each.
const SIDES = [
  [
    {
      title: "corrupt",
      players: [
        player(3, "Trufa Negra", "inveja", 10),
        player(7, "Barão da Lama", "ira", 9),
        player(11, "Dona Bolota", "gula", 2, "/cards/large/gula.webp"),
      ],
    },
    {
      title: "special",
      players: [player(1, "Lã Tonta", "ovelha", 8), player(12, "Dente Fino", "raposa", 8)],
    },
  ],
  [
    {
      title: "pure",
      players: [
        player(2, "Flor do Curral", "paciencia", "nothing"),
        player(4, "Olho Vivo", "clareza", 7),
        player(5, "Zé Modesto", "humildade", "power"),
        player(6, "Tia Poupada", "frugalidade", 4),
        player(8, "Meio Prato", "contencao"),
        player(9, "Pão Amigo", "partilha"),
        player(10, "Mãos Largas", "abundancia", 5),
      ],
    },
  ],
];

const HostPanel = () => {
  const { t } = useTranslations();
  const [shown, setShown] = useState(null);

  // The card shows while the pointer, or the keyboard, is on its player.
  const shows = (value) => ({
    tabIndex: 0,
    onMouseEnter: () => setShown(value),
    onMouseLeave: () => setShown(null),
    onFocus: () => setShown(value),
    onBlur: () => setShown(null),
  });

  const chose = ({ choice }) =>
    typeof choice === "number"
      ? t("pigsFault.chose.player").replace("{seat}", choice)
      : t(`pigsFault.chose.${choice}`);

  // The corrupt and the special are on the left, the pure on the right. The card
  // is kept outside the panels: their blur would otherwise hold it inside.
  return (
    <>
      {SIDES.map((groups, right) => (
        <SidePanel key={right} right={right}>
          {groups.map((group) => (
            <div key={group.title} className="mt-3 first:mt-0">
              <h2 className="text-xs font-black uppercase tracking-wider text-accent">{t(`pigsFault.${group.title}`)}</h2>
              <ul className="mt-2 space-y-1">
                {group.players.map((p) => (
                  <li
                    key={p.seat}
                    // A shocking pink outline marks who has already played.
                    className={`cursor-help rounded-lg border-2 bg-card/30 px-2 py-1 leading-tight transition-colors hover:border-accent focus-visible:border-accent focus-visible:outline-none ${p.choice ? "border-[#ff1493] shadow-[0_0_8px_#ff1493]" : "border-border"}`}
                    {...shows({ ...p, right })}
                  >
                    <p className="text-xs font-bold text-foreground">CPig {p.seat} · {p.nick}</p>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-primary">{t(`pigsFault.cards.${p.key}`)}</p>
                    <p className="mt-0.5 border-t border-border pt-0.5 text-[11px] text-foreground">{t(`pigsFault.moves.${p.key}`)}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </SidePanel>
      ))}

      {shown && (
        <div
          className={`pointer-events-none fixed left-4 top-1/2 z-[60] flex -translate-y-1/2 flex-col items-center gap-3 ${shown.right ? "md:left-auto md:right-[calc(max(11rem,14.4vw)+1rem)]" : "md:left-[calc(max(11rem,14.4vw)+1rem)]"}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={shown.card}
            alt={t(`pigsFault.cards.${shown.key}`)}
            className="h-[min(65svh,34rem)] w-auto rounded-xl shadow-2xl"
          />
          {shown.choice && (
            <p className="rounded-full border-2 border-accent bg-black/90 px-5 py-2 text-sm font-black uppercase tracking-wider text-accent shadow-2xl">
              {chose(shown)}
            </p>
          )}
        </div>
      )}
    </>
  );
};

export default HostPanel;
