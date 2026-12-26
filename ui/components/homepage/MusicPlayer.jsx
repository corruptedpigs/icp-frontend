"use client";

import { useEffect, useRef, useState } from "react";
import { Music, Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { useTranslations } from "../../../app/components/LanguageContext";
import PLAYLIST_URL from "./playlistUrl";
// A JSON list of { title, artist?, src, cover? }, for example pinned on Pinata.
// Songs are never stored in this repository (see docs/music.md).
// `src` and `cover` may be relative to the playlist itself, as in a pinned folder.
const loadSongs = async (url) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Playlist request failed: ${response.status}`);
  const base = new URL(url, window.location.href);
  const resolve = (path) => new URL(path, base).href;
  return (await response.json())
    .filter((song) => song?.title && song?.src)
    .map((song) => ({ ...song, src: resolve(song.src), cover: song.cover && resolve(song.cover) }));
};

const clock = (total) => {
  const s = Math.floor(total);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

// Any song but the one given, unless there is no other.
const randomSong = (songs, except) => {
  const others = songs.filter((song) => song !== except);
  return others[Math.floor(Math.random() * others.length)] ?? except;
};

// The sound button in the top bar, with a small player that drops from it.
// It only appears once a playlist has been fetched.
// Clicking it opens the player: the first time on the first song of the list,
// later on a random one if nothing is playing. With the player open, clicking it again pauses the music. Clicking elsewhere closes the
// popup and the music carries on, one random song after another.
const MusicPlayer = () => {
  const { t } = useTranslations();
  const box = useRef(null);
  const audio = useRef(null);
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(0);
  const [songs, setSongs] = useState([]);
  const [song, setSong] = useState(null);
  const [history, setHistory] = useState([]); // songs to go back to
  const list = useRef(null);

  useEffect(() => {
    if (!PLAYLIST_URL) return;
    let gone = false;
    loadSongs(PLAYLIST_URL)
      .then((list) => {
        if (gone || !list.length) return;
        setSongs(list);
        setSong(list[0]);
      })
      // Without a playlist there is simply no player.
      .catch((error) => console.warn(error));
    return () => { gone = true; };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e) => { if (!box.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Stays paused if the browser refuses to play it.
  const start = () => audio.current.play()?.catch(() => {});
  const toggle = () => (audio.current.paused ? start() : audio.current.pause());

  // The source is set here, not in the markup, so that play() runs within the
  // click that asked for it.
  const load = (next) => {
    setSong(next);
    setTime(0);
    setLength(0);
    audio.current.src = next.src;
    start();
  };

  const play = (next) => {
    // Before the first play there is nothing to go back to.
    if (audio.current.getAttribute("src")) setHistory((past) => [...past, song]);
    load(next);
  };

  const playRandom = () => play(randomSong(songs, song));

  const playPrevious = () => {
    setHistory(history.slice(0, -1));
    load(history[history.length - 1]);
  };

  const onButton = () => {
    if (open) audio.current.pause();
    // The first song on the list opens the first listen; after that, any other.
    else if (audio.current.paused) play(audio.current.getAttribute("src") ? randomSong(songs, song) : songs[0]);
    setOpen(!open);
  };

  // Show the current song in the list, without scrolling the page.
  useEffect(() => {
    const current = list.current?.querySelector("[aria-current]");
    if (current) list.current.scrollTop = current.offsetTop - list.current.clientHeight / 2;
  }, [open, song]);

  const seek = (value) => {
    audio.current.currentTime = value;
    setTime(value);
  };

  // Keeps the buttons after it at the end of the bar.
  if (!song) return <span className="ml-auto" />;

  return (
    // Not positioned on phones, so the popup spans the bar instead of the button.
    <div ref={box} className="ml-auto sm:relative lg:ml-4">
      <button
        type="button"
        onClick={onButton}
        aria-expanded={open}
        aria-label={t("nav.music")}
        className={`grid size-9 place-items-center rounded-full border backdrop-blur-md transition-all ${
          playing
            ? "border-accent/60 bg-accent/15 text-accent shadow-[0_0_18px_rgba(255,194,45,0.45)]"
            : "border-border/60 bg-white/[0.04] text-muted-foreground hover:text-foreground"
        }`}
      >
        {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={t("nav.music")}
          className="absolute inset-x-4 top-full mt-2 rounded-2xl border border-border bg-background/95 p-4 shadow-2xl backdrop-blur-xl sm:left-auto sm:right-0 sm:w-80"
        >
          <div className="flex items-center gap-3">
            {song.cover ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={song.cover} alt="" className="size-14 shrink-0 rounded-lg object-cover" />
            ) : (
              <span className="grid size-14 shrink-0 place-items-center rounded-lg bg-accent/15 text-accent">
                <Music className="size-6" />
              </span>
            )}
            <div className="min-w-0">
              <p className="text-sm font-semibold leading-snug text-foreground">{song.title}</p>
              <p className="text-xs text-muted-foreground">{song.artist}</p>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={playPrevious}
              disabled={history.length === 0}
              aria-label={t("media.previous")}
              className="grid size-9 shrink-0 place-items-center rounded-full text-foreground hover:text-accent disabled:opacity-30 disabled:hover:text-foreground"
            >
              <SkipBack className="size-5" />
            </button>
            <button
              type="button"
              onClick={toggle}
              aria-label={t(playing ? "media.pause" : "media.play")}
              className="grid size-11 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground"
            >
              {playing ? <Pause className="size-5" /> : <Play className="size-5" />}
            </button>
            <button
              type="button"
              onClick={playRandom}
              aria-label={t("media.next")}
              className="grid size-9 shrink-0 place-items-center rounded-full text-foreground hover:text-accent disabled:opacity-30 disabled:hover:text-foreground"
            >
              <SkipForward className="size-5" />
            </button>
          </div>
          <div className="mt-2">
            <input
              type="range"
              min={0}
              max={Math.round(length)}
              value={Math.round(time)}
              onChange={(e) => seek(Number(e.target.value))}
              aria-label={t("media.seek")}
              className="w-full accent-accent"
            />
            <div className="flex justify-between text-xs tabular-nums text-muted-foreground">
              <span>{clock(time)}</span>
              <span>{clock(length)}</span>
            </div>
          </div>
          <ul
            ref={list}
            aria-label={t("media.songs")}
            className="relative mt-3 max-h-[min(15rem,35vh)] overflow-y-auto overscroll-contain border-t border-border pt-2 [scrollbar-width:thin]"
          >
            {songs.map((item) => (
              <li key={item.src}>
                <button
                  type="button"
                  aria-current={item === song ? "true" : undefined}
                  onClick={() => (item === song ? start() : play(item))}
                  className={`w-full rounded-lg px-2 py-1.5 text-left hover:bg-white/10 ${
                    item === song ? "bg-accent/15 text-accent" : "text-foreground"
                  }`}
                >
                  <span className="block truncate text-sm">{item.title}</span>
                  {item.artist && <span className="block truncate text-xs text-muted-foreground">{item.artist}</span>}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Outside the popup, so closing it does not stop the song. */}
      <audio
        ref={audio}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={playRandom}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setLength(e.currentTarget.duration)}
      />
    </div>
  );
};

export default MusicPlayer;
