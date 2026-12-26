"use client";

import { useEffect, useState } from "react";

import NewFooter from "../../../ui/components/homepage/NewFooter";
import { useTranslations } from "../../../app/components/LanguageContext";
import HostPanel from "./HostPanel";
import RoomControls from "./RoomControls";

// The room of "It's not the pigs' fault", between the menu and the footer. It
// opens as the host sees it; ?vista=jogadores shows what the players see. A
// mockup: both are open to anyone and the seats do nothing yet and the
// buttons only look the part.
export default function PigsFaultPage() {
  const { t, ready } = useTranslations();
  const [host, setHost] = useState(true);
  useEffect(() => {
    setHost(new URLSearchParams(window.location.search).get("vista") !== "jogadores");
  }, []);
  if (!ready) return null;

  return (
    <>
      <section className="bg-background pt-[5.25rem]">
        <h1 className="sr-only">{t("games.card1.title")}</h1>
        {/* The room is the same in both views; the host's list floats over it. */}
        <div className="relative">
          {/* The buttons sit on the picture, so the two share a box. */}
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/pigs-fault-room-v3.webp"
              alt=""
              width={1672}
              height={941}
              className="block h-auto w-full"
            />
            <RoomControls />
          </div>
          {host && <HostPanel />}
        </div>
      </section>
      <NewFooter />
    </>
  );
}
