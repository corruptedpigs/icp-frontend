// The backgrounds of the room to choose from. The first one is what it opens
// with. `smoke` is the filter on the smoke of the night, purple as it is.
export const THEMES = [
  // Black smoke, over the orange of the embers.
  { key: "embers", image: "/pigs-fault/bg-embers.webp", smoke: "brightness(0.12)" },
  // No picture: the colour of the site.
  { key: "plain", image: null },
];

export const themeImage = (key) => {
  const image = THEMES.find((theme) => theme.key === key)?.image;
  return image ? `url(${image})` : "none";
};

export const themeSmoke = (key) => THEMES.find((theme) => theme.key === key)?.smoke ?? "none";
