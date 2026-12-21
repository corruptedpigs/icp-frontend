"use client";

import { useRef, useState } from "react";
import { ExternalLink, Pause, Play } from "lucide-react";
import { useTranslations } from "../../../app/components/LanguageContext";
import { SPACES } from "./spaces";

const clock = (total) => {
  const s = Math.floor(total);
  const two = (n) => String(n).padStart(2, "0");
  return `${Math.floor(s / 3600)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`;
};

const day = (date, locale) =>
  new Date(`${date}T12:00:00`).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" });

const Episode = ({ title, date, seconds, url, audio }) => {
  const { t, locale } = useTranslations();
  const player = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(seconds);

  const toggle = () => (player.current.paused ? player.current.play() : player.current.pause());

  const seek = (value) => {
    player.current.currentTime = value;
    setTime(value);
  };

  // Same shape as the video beside it: a 16:9 picture, then the title.
  return (
    <div>
      <div className="relative aspect-video overflow-hidden rounded-xl border border-border bg-black">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/community-pigs.jpg" alt="" loading="lazy" className="h-full w-full object-cover opacity-60" />
        <p className="absolute left-3 top-3 rounded-full bg-black/70 px-3 py-1 text-xs uppercase tracking-widest text-accent">
          {t("media.spacesLive")}
        </p>
        <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-black/80 px-4 py-3">
          <button
            type="button"
            onClick={toggle}
            disabled={!audio}
            aria-label={`${t(playing ? "media.pause" : "media.play")}: ${title}`}
            className="grid size-12 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground disabled:opacity-40"
          >
            {playing ? <Pause className="size-5" /> : <Play className="size-5" />}
          </button>
          <div className="flex-1">
            <input
              type="range"
              min={0}
              max={Math.round(length)}
              value={Math.round(time)}
              disabled={!audio}
              onChange={(event) => seek(Number(event.target.value))}
              aria-label={`${t("media.seek")}: ${title}`}
              className="w-full accent-accent disabled:opacity-40"
            />
            <div className="flex justify-between text-xs tabular-nums text-white/70">
              <span>{clock(time)}</span>
              <span>{clock(length)}</span>
            </div>
          </div>
        </div>
      </div>

      <p className="mt-3 font-semibold">{title}</p>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          {day(date, locale)}
          {!audio && ` · ${t("media.audioSoon")}`}
        </span>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 font-bold uppercase tracking-wider text-accent hover:underline"
        >
          {t("media.listenOnX")} <ExternalLink className="size-3.5" />
        </a>
      </div>

      {audio && (
        <audio
          ref={player}
          src={audio}
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
          onLoadedMetadata={(event) => setLength(event.currentTarget.duration)}
        />
      )}
    </div>
  );
};

// Shows the newest recording; once there are more, their dates pick another.
const SpacesPlayer = () => {
  const { locale } = useTranslations();
  const [chosen, setChosen] = useState(0);
  const space = SPACES[chosen];

  return (
    <>
      <Episode key={space.url} {...space} />
      {SPACES.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {SPACES.map(({ date, url }, i) => (
            <button
              key={url}
              type="button"
              aria-pressed={i === chosen}
              onClick={() => setChosen(i)}
              className={`rounded-full border px-3 py-1 text-xs ${i === chosen ? "border-accent text-accent" : "border-border text-muted-foreground"}`}
            >
              {day(date, locale)}
            </button>
          ))}
        </div>
      )}
    </>
  );
};

export default SpacesPlayer;
