"use client";

import { useEffect, useState } from "react";

import NewFooter from "../../../ui/components/homepage/NewFooter";
import { useTranslations } from "../../../app/components/LanguageContext";
import HostPanel from "./HostPanel";
import PlayerPanel from "./PlayerPanel";
import RoomControls from "./RoomControls";
import NightCameras from "./NightCameras";
import TurnSwitch from "./TurnSwitch";
import smoke from "./NightSmoke.module.css";

// The room of "It's not the pigs' fault", between the menu and the footer. It
// opens as the host sees it; ?vista=jogadores shows what the players see. A
// mockup: both are open to anyone and the seats do nothing yet and the
// buttons only look the part.
export default function PigsFaultPage() {
  const { t, ready } = useTranslations();
  const [host, setHost] = useState(true);
  const [night, setNight] = useState(false);
  useEffect(() => {
    setHost(new URLSearchParams(window.location.search).get("vista") !== "jogadores");
  }, []);
  if (!ready) return null;

  return (
    <>
      <section className="bg-background pt-[5.25rem]">
        <h1 className="sr-only">{t("games.card1.title")}</h1>
        {/* The room is the same in both views; each has its own side panels. */}
        <div className="relative">
          {/* The buttons sit on the picture, so the two share a box. */}
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/pigs-fault-hud-day-v2.webp"
              alt=""
              width={1672}
              height={941}
              className="block h-auto w-full"
            />
            {/* The night picture fades in over the day one. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/pigs-fault-hud-night-v2.webp"
              alt=""
              className={`absolute inset-0 h-full w-full transition-opacity duration-1000 ${night ? "opacity-100" : "opacity-0"}`}
            />
            {night && <NightCameras />}
            <RoomControls />
          </div>
          {host ? <HostPanel /> : <PlayerPanel />}
        </div>
      </section>
      {night && <div aria-hidden="true" className={smoke.smoke} />}
      <TurnSwitch night={night} onChange={setNight} />
      <NewFooter />
    </>
  );
}
