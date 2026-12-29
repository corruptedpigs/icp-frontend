"use client";

import { useTranslations } from "../../../app/components/LanguageContext";
import { ART, CORRUPT, ME, NAMES, exposedIn, seatBox } from "./seats";

// The name of each seat, at the top of its frame. Sizes are in cqw,
// so they follow the picture.
const SeatMarks = ({ corrupt, night, round }) => {
  const exposed = exposedIn(round);
  const { t } = useTranslations();
  const me = ME[corrupt ? "corrupt" : "pure"];

  // It waits for the card under the name to be halfway through its turn.
  const swap = "transition-all delay-700 duration-0 motion-reduce:transition-none";

  return NAMES.map((name, i) => {
    // The dead show their card at all times, the other corrupt only at night.
    const art = ART[exposed[i + 1] || (night && CORRUPT[i + 1])];

    return (
      <div key={name} style={seatBox(i + 1)} className="pointer-events-none absolute">
        {/* A seat filled by card art has a pale box for the name. */}
        <p className={`${swap} absolute inset-x-[6%] truncate text-center text-[1.05cqw] font-black leading-tight ${art ? "top-[4.7%] text-[#3b2411]" : "top-[6.5%] text-white"}`}>
          {/* Over the card back the name has a dark base, clear of its lines. */}
          <span className={`${swap} ${art ? "" : "rounded-full bg-black/85 px-[0.6cqw]"}`}>
            {name}
            {/* Amber is lost on the pale box. */}
            {i + 1 === me && <span className={art ? "text-[#7e22ce]" : "text-amber-300"}> ({t("pigsFault.player.you")})</span>}
          </span>
        </p>
      </div>
    );
  });
};

export default SeatMarks;
