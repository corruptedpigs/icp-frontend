"use client";

import { useState } from "react";

import { useTranslations } from "../../../app/components/LanguageContext";

// Mockup of a round seen by the host: who holds which card and what each one did
// with it. Names and moves are invented.
const player = (seat, nick, key, card = `/pigs-fault/${key}.webp`) => ({ seat, nick, key, card });

// The two panels, left and right, and the groups listed in each.
const SIDES = [
  [
    {
      title: "corrupt",
      players: [
        player(3, "Trufa Negra", "inveja"),
        player(7, "Barão da Lama", "ira"),
        player(11, "Dona Bolota", "gula", "/cards/large/gula.webp"),
      ],
    },
    {
      title: "special",
      players: [player(1, "Lã Tonta", "ovelha"), player(12, "Dente Fino", "raposa")],
    },
  ],
  [
    {
      title: "pure",
      players: [
        player(2, "Flor do Curral", "paciencia"),
        player(4, "Olho Vivo", "clareza"),
        player(5, "Zé Modesto", "humildade"),
        player(6, "Tia Poupada", "frugalidade"),
        player(8, "Meio Prato", "contencao"),
        player(9, "Pão Amigo", "partilha"),
        player(10, "Mãos Largas", "abundancia"),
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

  // The lists float over the margins of the picture, the corrupt and the
  // special on the left, the pure on the right; on narrow windows they sit under it. The card is kept
  // outside them: the blur would otherwise hold it inside its panel.
  return (
    <>
      {SIDES.map((groups, right) => (
        <aside
          key={right}
          className={`px-2 py-2 md:absolute md:top-2 md:max-h-[calc(100%-1rem)] md:w-[14.4%] md:min-w-[11rem] md:overflow-y-auto md:rounded-xl md:border md:border-border md:bg-background/30 md:backdrop-blur-[6px] ${right ? "md:right-2" : "md:left-2"}`}
        >
          {groups.map((group) => (
            <div key={group.title} className="mt-3 first:mt-0">
              <h2 className="text-xs font-black uppercase tracking-wider text-accent">{t(`pigsFault.${group.title}`)}</h2>
              <ul className="mt-2 space-y-1">
                {group.players.map((p) => (
                  <li
                    key={p.seat}
                    className="cursor-help rounded-lg border border-border bg-card/30 px-2 py-1 leading-tight transition-colors hover:border-accent focus-visible:border-accent focus-visible:outline-none"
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
        </aside>
      ))}

      {shown && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={shown.card}
          alt={t(`pigsFault.cards.${shown.key}`)}
          className={`pointer-events-none fixed left-4 top-1/2 z-40 h-[min(70svh,34rem)] w-auto -translate-y-1/2 rounded-xl shadow-2xl ${shown.right ? "md:left-auto md:right-[calc(max(11rem,14.4vw)+1rem)]" : "md:left-[calc(max(11rem,14.4vw)+1rem)]"}`}
        />
      )}
    </>
  );
};

export default HostPanel;
