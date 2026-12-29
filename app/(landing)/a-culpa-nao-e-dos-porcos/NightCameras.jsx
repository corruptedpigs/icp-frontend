"use client";

import { useTranslations } from "../../../app/components/LanguageContext";
import { CORRUPT, exposedIn, seatBox } from "./seats";
import smoke from "./NightSmoke.module.css";

// At night the cameras of the corrupt stay on; the Board shows their cards. The
// others go off, under thick smoke. A mockup: there is no video yet.
const EVERYONE = Array.from({ length: 12 }, (_, i) => i + 1);

const NightCameras = ({ leaving, round }) => {
  const exposed = exposedIn(round);
  const { t } = useTranslations();

  return EVERYONE.filter((seat) => !CORRUPT[seat]).map((seat) => (
    <div
      key={seat}
      style={seatBox(seat)}
      className={`absolute ${leaving ? smoke.leaving : smoke.veil}`}
    >
      {/* The smoke clears as a player dies, to show their card. */}
      <div className={`absolute inset-0 transition-opacity duration-[1400ms] ${exposed[seat] ? "opacity-0" : ""}`}>
        {/* Each seat starts its smoke elsewhere, so that no two look alike. */}
        <div aria-hidden="true" className={smoke.seat} style={{ "--from": `${seat * 73}px` }} />
      </div>
      {/* The smoke says it on screen; the words are for screen readers. */}
      {!exposed[seat] && <p className="sr-only">{t("pigsFault.turn.noVideo")}</p>}
    </div>
  ));
};

export default NightCameras;
