// The twelve seats on a table of 1672 by 941: two blocks of six, one on each
// side of the emblem.
export const PICTURE = { width: 1672, height: 941 };

// Invented meme names for seat 1 to 12, for the mockup only.
export const NAMES = [
  "Bacon", "Stonks", "Febras", "Leitão",
  "Chouriço", "Oinkinator", "Torresmo", "Salsicha",
  "Presunto", "Focinho", "Lamacento", "Toucinho",
];

// The seat of the player looking, on each side.
export const ME = { pure: 4, corrupt: 7 };

// The corrupt of the round, revealed or not, and the card of each.
export const CORRUPT = { 3: "ira", 7: "inveja", 11: "gula" };

// The dead, pure or corrupt: the round from which each one is out, and the card
// then revealed. It takes the place of the camera, by day and by night.
const DEAD = { 2: { from: 5, card: "frugalidade" }, 3: { from: 5, card: "ira" } };
export const exposedIn = (round) =>
  Object.fromEntries(Object.entries(DEAD).filter(([, { from }]) => round >= from).map(([seat, { card }]) => [seat, card]));

// Cards with art of their own, which fills the whole seat instead of the frame.
export const ART = { inveja: "/pigs-fault/art-inveja.webp", ira: "/pigs-fault/art-ira.webp", gula: "/pigs-fault/art-gula.webp", frugalidade: "/pigs-fault/art-frugalidade.webp" };

// Left edges and tops, in the units of PICTURE. A seat has the shape of its frame.
const COLUMNS = [12, 226, 440, 1026, 1240, 1454];
const ROWS = [14, 475];
const WIDTH = 206;
const HEIGHT = 441;

// The opening of a frame, to cut the frame that a card art brings with it.
export const CUT = { clipPath: "inset(3.5% 8% round 11.8% / 6.5%)" };

// The rounds the mockup goes through.
export const FIRST_ROUND = 4;
export const LAST_ROUND = 5;

export const across = (x) => `${(x / PICTURE.width) * 100}%`;
export const down = (y) => `${(y / PICTURE.height) * 100}%`;

// Where seat 1 to 12 sits, as the style of a box laid over the table.
export const seatBox = (seat) => ({
  left: across(COLUMNS[(seat - 1) % 6]),
  top: down(ROWS[Math.floor((seat - 1) / 6)]),
  width: across(WIDTH),
  height: down(HEIGHT),
});
