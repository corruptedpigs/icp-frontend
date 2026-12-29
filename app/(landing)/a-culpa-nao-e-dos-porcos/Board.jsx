/* eslint-disable @next/next/no-img-element */
import { useState } from "react";

import ArtCard from "./ArtCard";
import VideoFeed from "./VideoFeed";
import { CORRUPT, CUT, LAST_ROUND, NAMES, across, down, exposedIn, seatBox } from "./seats";

// The frame of a living seat tells whether the player is speaking. A revealed
// role has its own frame, over that one. Invented, for the mockup.
const SPEAKING = 9;
const frame = (seat) => (seat === SPEAKING ? "speaking" : "normal");

// The opening of a frame, where the video or the card goes.
const OPENING = "absolute inset-x-[8%] inset-y-[3.5%] overflow-hidden rounded-[14%/7%]";

// The back of the cards.
const Back = ({ className = "" }) => <img src="/pigs-fault/card-back.webp" alt="" className={`h-full w-full object-cover ${className}`} />;

// What goes inside a frame: "video", "back" or the name of a card.
const View = ({ seat, view }) => {
  if (view === "video") return <div className={OPENING}><VideoFeed seat={seat} /></div>;
  if (view === "back") return <div className={OPENING}><Back className="brightness-[0.6]" /></div>;
  return <div className="h-full w-full" style={CUT}><ArtCard card={view} /></div>;
};

// Turns over, in 3D and on its upright axis, each time the view changes: the new
// one goes to the face that is out of sight. It turns one way and then back.
const Turner = ({ seat, view }) => {
  const [{ side, faces }, setTurn] = useState({ side: 0, faces: [view, null] });
  if (faces[side] !== view) {
    const next = [...faces];
    next[1 - side] = view;
    setTurn({ side: 1 - side, faces: next });
  }

  return (
    <div className={`absolute inset-0 transition-transform duration-[1400ms] ease-in-out [transform-style:preserve-3d] motion-reduce:transition-none ${side ? "[transform:rotateY(180deg)]" : ""}`}>
      {faces.map((face, i) => (
        <div key={i} className={`absolute inset-0 [backface-visibility:hidden] ${i ? "[transform:rotateY(180deg)]" : ""}`}>
          {face && <View seat={seat} view={face} />}
        </div>
      ))}
    </div>
  );
};

// The table, built from loose pieces over the page: the twelve seats, each with
// its own frame, around a middle left for the player, with the emblem faint
// behind it. By day the living are on video. What a seat shows changes as night
// falls, to the back of the cards or to the card of a corrupt, and as a player
// dies, to their card. Each change turns it over inside a frame that stays put.
const Board = ({ night, round }) => {
  const exposed = exposedIn(round);
  const dim = `transition duration-[3200ms] ${night ? "brightness-[0.6]" : ""}`;

  return (
    <div className="aspect-[1672/941] w-full">
      <div className="absolute inset-0">
        <img
          src="/pigs-fault/pig.webp"
          alt=""
          style={{ left: across(686), top: down(118), width: across(300) }}
          className={`absolute h-auto opacity-20 ${dim}`}
        />
        {NAMES.map((name, i) => {
          const seat = i + 1;
          const corrupt = CORRUPT[seat];
          // A card in sight: that of the dead, and by night that of a corrupt.
          const card = exposed[seat] || (night && corrupt);

          return (
            <div key={name} style={seatBox(seat)} className="absolute [perspective:100cqw]">
              <div className={`${OPENING} bg-black`} />
              <Turner seat={seat} view={card || (night ? "back" : "video")} />
              {/* A card in sight is not dimmed, nor is its frame. */}
              <img src={`/pigs-fault/frame-${frame(seat)}.webp`} alt="" className={`absolute inset-0 h-full w-full ${card ? "" : dim}`} />
              {/* The frame of the role, only for those who ever show their card. */}
              {(corrupt || exposedIn(LAST_ROUND)[seat]) && (
                <img
                  src={`/pigs-fault/frame-${corrupt ? "corrupt" : "pure"}.webp`}
                  alt=""
                  className={`absolute inset-0 h-full w-full transition-opacity duration-[1400ms] ${card ? "" : "opacity-0"}`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Board;
