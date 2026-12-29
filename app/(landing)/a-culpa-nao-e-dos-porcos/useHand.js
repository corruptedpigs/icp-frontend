"use client";

import { useState } from "react";

import { ME, exposedIn } from "./seats";

// The choice of the player looking: an action, another player and a
// confirmation. The table shares it with the menu in its middle, as a click on a
// seat picks that player. Nothing is sent. One invented player of each side.
const PLAYERS = {
  pure: { seat: ME.pure, key: "clareza", actions: ["investigate", "vote"] },
  corrupt: { seat: ME.corrupt, key: "inveja", actions: ["vote"] },
};
const SEATS = Array.from({ length: 12 }, (_, i) => i + 1);

export default function useHand(corrupt, round) {
  const me = PLAYERS[corrupt ? "corrupt" : "pure"];
  const [picked, setAction] = useState(null);
  const action = me.actions.includes(picked) ? picked : me.actions[0];
  // Each action has its own player and its own confirmation, in each round and
  // on each side.
  const [choices, setChoices] = useState({});
  const slot = (key) => `${me.seat}-${round}-${key}`;
  const { target = null, done = false } = choices[slot(action)] ?? {};
  const choose = (next) => setChoices((now) => ({ ...now, [slot(action)]: next }));
  const out = exposedIn(round);

  return {
    me,
    action,
    setAction,
    target,
    done,
    // Who can be picked: the living, other than the player.
    targets: SEATS.filter((seat) => seat !== me.seat && !out[seat]),
    isDone: (key) => choices[slot(key)]?.done,
    // Another player asks for a new confirmation.
    pick: (seat) => choose({ target: seat, done: false }),
    confirm: () => choose({ target, done: true }),
  };
}
