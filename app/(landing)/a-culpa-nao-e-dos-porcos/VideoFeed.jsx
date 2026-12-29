// A stand-in for the video of a player: an invented, drawn person in front of a
// room, one for each seat. For the mockup only, until there is real video.
const PEOPLE = [
  { wall: ["#3b5b7a", "#1d2b3f"], room: "window", skin: "#f0c3a0", hair: "#4a2f20", style: "short", top: "#d9534f" },
  { wall: ["#7a5a6e", "#33243a"], room: "shelf", skin: "#d99a6c", hair: "#1f1612", style: "long", top: "#f2c14e" },
  { wall: ["#4f6b5a", "#1f2e27"], room: "plant", skin: "#e8b48c", hair: "#7a4a24", style: "short", top: "#5b7db1", beard: true },
  { wall: ["#6b5844", "#2b231c"], room: "lamp", skin: "#8d5a3b", hair: "#15100d", style: "curly", top: "#6fbf9a", glasses: true },
  { wall: ["#53607e", "#23283a"], room: "frame", skin: "#f3cdb0", hair: "#c9933f", style: "bun", top: "#8e6bc4" },
  { wall: ["#77503f", "#2f1f1b"], room: "window", skin: "#c58258", hair: "#2a1a12", style: "cap", top: "#3f8f8a", cap: "#c0392b" },
  { wall: ["#41616b", "#1a2a30"], room: "shelf", skin: "#eab996", hair: "#8c8c8c", style: "bald", top: "#46506b", beard: true, glasses: true },
  { wall: ["#6a4c73", "#291e31"], room: "lamp", skin: "#a96b45", hair: "#1a110c", style: "long", top: "#e8765c" },
  { wall: ["#5c6444", "#25291b"], room: "frame", skin: "#f1c6a5", hair: "#b5482a", style: "curly", top: "#3d6fa8" },
  { wall: ["#4a5578", "#1e2233"], room: "plant", skin: "#70452e", hair: "#100c0a", style: "short", top: "#e0a84e", headphones: true },
  { wall: ["#7a5248", "#31201d"], room: "shelf", skin: "#f0bf9c", hair: "#23170f", style: "bun", top: "#4f9d69", glasses: true },
  { wall: ["#3f6672", "#182a31"], room: "window", skin: "#d7a077", hair: "#5a3620", style: "cap", top: "#b0506e", cap: "#2f3b57", headphones: true },
];

const ROOMS = {
  window: (
    <>
      <rect x="14" y="52" width="66" height="104" rx="3" fill="#bfe3ff" opacity="0.45" />
      <path d="M47 52v104M14 104h66" stroke="#fff" strokeWidth="3" opacity="0.35" />
    </>
  ),
  shelf: (
    <>
      <path d="M0 98h172M0 150h60" stroke="#000" strokeWidth="6" opacity="0.3" />
      <path d="M16 96V68h10v28M29 96V60h9v36M41 96V72h12v24M122 96V66h11v30M136 96V74h9v22" stroke="#fff" strokeWidth="1" fill="#fff" opacity="0.18" />
    </>
  ),
  plant: (
    <>
      <path d="M146 250c-26-30-28-70-6-96 16 28 18 66 6 96zM146 250c4-40 18-60 34-70 4 30-10 58-34 70zM146 250c-10-24-32-38-50-40 6 26 24 40 50 40z" fill="#8fd19e" opacity="0.3" />
      <path d="M128 250h38l-6 40h-26z" fill="#000" opacity="0.25" />
    </>
  ),
  lamp: (
    <>
      <circle cx="136" cy="100" r="52" fill="#ffd27a" opacity="0.2" />
      <path d="M120 104l8-30h18l8 30z" fill="#ffd27a" opacity="0.65" />
      <path d="M137 104v120" stroke="#000" strokeWidth="4" opacity="0.3" />
    </>
  ),
  frame: (
    <>
      <rect x="104" y="60" width="50" height="66" rx="2" fill="#000" opacity="0.2" stroke="#e9c46a" strokeOpacity="0.5" strokeWidth="4" />
      <rect x="20" y="92" width="36" height="28" rx="2" fill="#fff" opacity="0.12" />
    </>
  ),
};

// What goes behind the head, and what goes over it.
const BEHIND = {
  long: "M40 196c-8-92 100-92 92 0l8 70c-14 14-34 8-36-10H68c-2 18-22 24-36 10z",
  bun: "M68 126a18 18 0 1 1 36 0a18 18 0 1 1-36 0z",
};
const OVER = {
  short: "M45 184c-6-70 88-70 82 0-4-18-10-24-18-30-18 10-40 6-52 2-6 8-10 14-12 28z",
  long: "M45 188c-6-74 88-74 82 0-8-26-22-34-32-38-10 16-30 26-50 38z",
  bun: "M46 178c-2-62 82-62 80 0-10-24-24-30-40-30s-30 6-40 30z",
  curly: "M44 180c-14-8-8-30 6-28-6-20 16-32 28-20 6-18 30-16 34 0 16-8 30 10 20 24 12 8 4 28-6 24-6-22-22-28-40-26s-34 6-42 26z",
};

const VideoFeed = ({ seat }) => {
  const { wall, room, skin, hair, style, top, cap, beard, glasses, headphones } = PEOPLE[seat - 1];
  const sky = `feed-wall-${seat}`;

  return (
    <svg viewBox="0 0 172 410" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="h-full w-full">
      <defs>
        <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={wall[0]} />
          <stop offset="1" stopColor={wall[1]} />
        </linearGradient>
      </defs>
      <rect width="172" height="410" fill={`url(#${sky})`} />
      {ROOMS[room]}
      {BEHIND[style] && <path d={BEHIND[style]} fill={hair} />}
      {/* Neck, shoulders and the neckline. */}
      <path d="M70 222h32v44H70z" fill={skin} />
      <path d="M70 222h32v18q-16 10-32 0z" fill="#000" opacity="0.15" />
      <path d="M-8 410c0-106 36-150 78-156q16 22 32 0c42 6 78 50 78 156z" fill={top} />
      <path d="M34 410v-70M138 410v-70" stroke="#000" strokeWidth="3" opacity="0.15" />
      {/* Head. */}
      <circle cx="46" cy="190" r="8" fill={skin} />
      <circle cx="126" cy="190" r="8" fill={skin} />
      <ellipse cx="86" cy="185" rx="40" ry="48" fill={skin} />
      {beard && <path d="M48 196c4 52 72 52 76 0-10 16-20 12-38 12s-28 4-38-12z" fill={hair} />}
      <path d="M63 173q8-5 16 0M93 173q8-5 16 0" stroke={hair} strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <circle cx="71" cy="185" r="4" fill="#23170f" />
      <circle cx="101" cy="185" r="4" fill="#23170f" />
      <path d="M86 188l-4 14h7" stroke="#000" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.25" />
      <path d="M73 213q13 10 26 0" stroke="#7a2e2a" strokeWidth="4" strokeLinecap="round" fill="none" />
      {OVER[style] && <path d={OVER[style]} fill={hair} />}
      {style === "cap" && (
        <>
          <path d="M45 166c0-48 82-48 82 0z" fill={cap} />
          <path d="M45 162h82c14 0 24 6 24 12-30-8-70-6-106 0z" fill={cap} />
          <path d="M45 164h82" stroke="#000" strokeWidth="3" opacity="0.25" />
        </>
      )}
      {glasses && (
        <path d="M58 185a13 12 0 1 0 26 0a13 12 0 1 0-26 0M88 185a13 12 0 1 0 26 0a13 12 0 1 0-26 0M84 183h4M58 183l-12-3M114 183l12-3" stroke="#1b1b22" strokeWidth="3" fill="none" />
      )}
      {headphones && (
        <>
          <path d="M42 186c-6-82 94-82 88 0" stroke="#15151c" strokeWidth="7" fill="none" />
          <rect x="34" y="174" width="16" height="34" rx="8" fill="#15151c" />
          <rect x="122" y="174" width="16" height="34" rx="8" fill="#15151c" />
        </>
      )}
    </svg>
  );
};

export default VideoFeed;
