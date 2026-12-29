"use client";

import { useEffect, useState } from "react";

import { useTranslations } from "../../../app/components/LanguageContext";
import CardZoom, { CardPreview } from "./CardZoom";
import { CORRUPT, NAMES, exposedIn, seatBox } from "./seats";

// Invented votes, one list per round: who seat 1 to 12 voted for. 0 is no vote.
// The dead stop voting: seats 2 and 3 after round 4, when most vote against
// seat 3, whose Ira takes seat 2 along.
const ROUNDS = [
  [10, 7, 10, 3, 12, 3, 10, 0, 1, 7, 6, 7],
  [3, 7, 6, 7, 11, 1, 3, 7, 4, 9, 4, 6],
  [7, 11, 6, 3, 3, 3, 10, 3, 3, 11, 3, 3],
  [3, 3, 6, 3, 3, 7, 10, 3, 3, 7, 4, 3],
  [11, 0, 0, 7, 11, 11, 6, 11, 7, 11, 9, 7],
];
// Those still to vote in the round being played.
const PENDING = [5, 9, 10, 12];

// Where the cards start in their flavour texts: drawn once per visit, and the
// same in either language.
const DRAW = Math.random();
// A step through the list that looks random and never gives the same text twice
// in a row.
const STEP = 0.618;

// The votes of a player, over their seat: while the mouse is on it, or after a
// tap, until a tap somewhere else. While the mouse is on a seat with its card on
// show, that card also appears in large in the centre. A click picks that player
// in the menu, if they can be picked. A click on a seat with its card on show
// also has the pig of the card say one of its flavour texts. Without a mouse,
// which has no hover, a second tap or the keyboard opens that card over the
// page.
const SeatHistory = ({ night, round, hand }) => {
  const exposed = exposedIn(round);
  const { t } = useTranslations();
  const [open, setOpen] = useState(null);
  const [zoomed, setZoomed] = useState(null);
  const [hovered, setHovered] = useState(null);
  // The clicks on cards on show: each one moves on to other flavour texts.
  const [said, setSaid] = useState(0);
  // The seat whose pig is speaking.
  const [speaking, setSpeaking] = useState(null);

  const onShow = (seat) => exposed[seat] || (night && CORRUPT[seat]);
  const canPick = (seat) => hand.targets.includes(seat);
  const enlarges = (seat) => !canPick(seat) && onShow(seat);
  // What the pig of the card on a seat is saying, if it is.
  const speech = (seat) => {
    if (seat !== speaking || !onShow(seat)) return undefined;
    const lines = t(`pigsFault.art.${onShow(seat)}.flavour`);
    return { key: said, line: lines[Math.floor(((DRAW + seat * 0.37 + said * STEP) % 1) * lines.length)] };
  };

  const press = (seat, e) => {
    const mouse = e.nativeEvent.pointerType === "mouse";
    if (onShow(seat)) {
      setSaid(said + 1);
      setSpeaking(seat);
    }
    // Picking the same player again keeps a confirmation already given.
    if (canPick(seat) && hand.target !== seat) hand.pick(seat);
    // Enter and space count no clicks.
    if (enlarges(seat) && (e.detail === 0 || (!mouse && open === seat))) setZoomed(seat);
    // A tap on the open seat closes it; a click of the mouse does not.
    else setOpen(open === seat && !mouse ? null : seat);
  };

  useEffect(() => {
    if (open === null) return;
    const outside = (e) => { if (!e.target.closest("[data-seat]")) setOpen(null); };
    const escape = (e) => { if (e.key === "Escape") setOpen(null); };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  // It stays inside the frame, which tells the state of the player, and under the
  // name. Wider than that only on small screens, never off the table.
  const card = (seat) => {
    const box = seatBox(seat);
    const centre = `${box.left} + ${box.width} / 2`;
    return {
      "--w": `max(calc(${box.width} * 0.82), 8rem)`,
      width: "var(--w)",
      top: `calc(${box.top} + 3.6cqw)`,
      minHeight: `calc(${box.height} - 4.8cqw)`,
      left: `clamp(0px, calc(${centre} - var(--w) / 2), calc(100% - var(--w)))`,
    };
  };

  return (
    <>
      {NAMES.map((name, i) => (
        <button
          key={name}
          type="button"
          data-seat
          data-quiet={onShow(i + 1) ? true : undefined}
          style={seatBox(i + 1)}
          aria-label={[t("pigsFault.history.open").replace("{name}", name), canPick(i + 1) && t("pigsFault.history.pick"), enlarges(i + 1) && t("pigsFault.player.enlarge")].filter(Boolean).join(". ")}
          aria-expanded={open === i + 1}
          onPointerEnter={(e) => {
            if (e.pointerType !== "mouse") return;
            setOpen(i + 1);
            setHovered(i + 1);
            // Its pig only speaks on a new click.
            setSpeaking(null);
          }}
          onPointerLeave={(e) => {
            if (e.pointerType !== "mouse") return;
            setOpen(null);
            setHovered(null);
          }}
          onClick={(e) => press(i + 1, e)}
          onFocus={(e) => e.target.matches(":focus-visible") && setOpen(i + 1)}
          // The seat clicked before loses the focus only now, while this one is
          // already open: it must not close it.
          onBlur={() => setOpen((seat) => (seat === i + 1 ? null : seat))}
          className={`absolute touch-manipulation rounded-[1cqw] ${canPick(i + 1) || onShow(i + 1) ? "cursor-pointer" : ""}`}
        />
      ))}
      {!zoomed && onShow(hovered) && <CardPreview card={onShow(hovered)} owner={NAMES[hovered - 1]} speech={speech(hovered)} />}
      {zoomed && <CardZoom card={exposed[zoomed] || CORRUPT[zoomed]} owner={NAMES[zoomed - 1]} speech={speech(zoomed)} onClose={() => { setZoomed(null); setSpeaking(null); }} />}
      {open !== null && (
        <div
          role="status"
          style={card(open)}
          className="pointer-events-none absolute z-10 rounded-xl bg-black/60 p-2 text-center text-white text-[length:max(0.6875rem,0.95cqw)] leading-tight"
        >
          <ol className="space-y-1.5">
            {ROUNDS.slice(0, round).map((votes, i) => {
              // null is a vote still to come.
              const vote = i + 1 === round && PENDING.includes(open) ? null : votes[open - 1];
              return (
                <li key={i} className="rounded-lg bg-white/10 px-1 py-1">
                  <p className="font-semibold text-amber-200 text-[0.85em]">{t("pigsFault.history.round").replace("{n}", i + 1)}</p>
                  <p className={vote ? "font-bold" : "text-white/60"}>
                    {vote ? NAMES[vote - 1] : t(`pigsFault.history.${vote === null ? "pending" : "none"}`)}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </>
  );
};

export default SeatHistory;
