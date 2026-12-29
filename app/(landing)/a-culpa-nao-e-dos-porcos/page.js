"use client";

import { useEffect, useState } from "react";

import NewFooter from "../../../ui/components/homepage/NewFooter";
import { useTranslations } from "../../../app/components/LanguageContext";
import PlayerHand from "./PlayerHand";
import RoomControls from "./RoomControls";
import NightCameras from "./NightCameras";
import Board from "./Board";
import SeatMarks from "./SeatMarks";
import SeatHistory from "./SeatHistory";
import { FIRST_ROUND } from "./seats";
import useFullscreen from "./useFullscreen";
import useHand from "./useHand";
import { THEMES, themeImage, themeSmoke } from "./themes";
import smoke from "./NightSmoke.module.css";

// The room of "It's not the pigs' fault", between the menu and the footer.
// There is no human host: the AI runs the round, and every seat with video is a
// player, so all see it as a player does. It opens as a pure player sees it;
// ?vista=corrupto shows a corrupt one, as does the test switch in the table. A
// mockup: the seats only show invented votes and the buttons only look the part.
export default function PigsFaultPage() {
  const { t, ready } = useTranslations();
  const [night, setNight] = useState(false);
  // What the night brings stays by day for as long as it takes to fade out.
  const [veil, setVeil] = useState(false);
  if (night && !veil) setVeil(true);
  const full = useFullscreen();
  // The background chosen, kept from one visit to the next.
  const [theme, setTheme] = useState(THEMES[0].key);
  useEffect(() => {
    const saved = window.localStorage.getItem("pigsFault.theme");
    if (THEMES.some(({ key }) => key === saved)) setTheme(saved);
  }, []);
  const changeTheme = (key) => {
    setTheme(key);
    window.localStorage.setItem("pigsFault.theme", key);
  };
  const [corrupt, setCorrupt] = useState(false);
  const [round, setRound] = useState(FIRST_ROUND);
  const hand = useHand(corrupt, round);
  useEffect(() => {
    setCorrupt(new URLSearchParams(window.location.search).get("vista") === "corrupto");
  }, []);
  if (!ready) return null;

  return (
    <>
      {/* The picture of the theme covers the room, also in full screen. */}
      <section className="bg-background bg-[image:var(--room)] bg-cover bg-bottom pt-[5.25rem]" style={{ "--room": themeImage(theme), "--smoke": themeSmoke(theme) }}>
        <h1 className="sr-only">{t("games.card1.title")}</h1>
        {/* The table has the whole width, and what the player reads and does
            sits in the middle of it. The space at its foot clears the buttons,
            except in full screen, where it takes all, over the menu. */}
        <div
          data-full={full}
          className="group/room md:flex md:h-[calc(100svh-5.25rem)] md:data-[full=true]:fixed md:data-[full=true]:inset-0 md:data-[full=true]:z-50 md:data-[full=true]:h-auto md:data-[full=true]:bg-background md:data-[full=true]:bg-[image:var(--room)] md:data-[full=true]:bg-cover md:data-[full=true]:bg-bottom"
        >
          <div className="md:flex md:min-w-0 md:flex-1 md:items-center md:justify-center md:pb-16 md:[container-type:size] md:group-data-[full=true]/room:pb-0">
            {/* What sits on the picture shares its box. */}
            <div className="relative [container-type:inline-size] md:w-[min(100cqw,177.68cqh)]">
              <div className="relative">
                <Board night={night} round={round} />
                {veil && <NightCameras leaving={!night} round={round} />}
                <SeatMarks corrupt={corrupt} night={night} round={round} />
                <SeatHistory night={night} round={round} hand={hand} />
              </div>
              <PlayerHand hand={hand} corrupt={corrupt} onCorruptChange={setCorrupt} round={round} onRoundChange={setRound} night={night} onNightChange={setNight} />
            </div>
          </div>
        </div>
      </section>
      {veil && (
        <div
          aria-hidden="true"
          className={`${smoke.smoke} ${night ? "" : smoke.leaving}`}
          style={{ "--smoke": themeSmoke(theme), zIndex: full ? 55 : undefined }}
          onAnimationEnd={(e) => !night && e.target === e.currentTarget && setVeil(false)}
        />
      )}
      <RoomControls theme={theme} onThemeChange={changeTheme} />
      <NewFooter />
    </>
  );
}
