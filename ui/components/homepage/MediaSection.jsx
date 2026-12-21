"use client";

import { useRef, useState } from "react";
import { Maximize2, Mic, Play, Radio, X } from "lucide-react";
import { useTranslations } from "../../../app/components/LanguageContext";
import SpacesPlayer from "./SpacesPlayer";

const MediaSection = () => {
  const { t, ready } = useTranslations();
  const [playing, setPlaying] = useState(null);
  const [started, setStarted] = useState([]);
  const popup = useRef(null);
  const large = useRef(null);
  const clips = useRef([]);
  if (!ready) return null;

  const videos = t("media.videos");
  const titles = Array.isArray(videos) ? videos : [];
  const interview = t("media.interviewTitle"); // the clip after the street ones

  // Only one clip plays at a time.
  const onPlay = (i) => {
    setStarted((list) => (list.includes(i) ? list : [...list, i]));
    clips.current.forEach((clip, other) => {
      if (other !== i) clip?.pause();
    });
  };

  // Starting a video or a recording stops whatever else was playing here.
  const pauseRest = (event) => {
    event.currentTarget.querySelectorAll("audio, video").forEach((media) => {
      if (media !== event.target) media.pause();
    });
  };

  const open = (i) => {
    clips.current.forEach((clip) => clip?.pause());
    setPlaying(i);
    popup.current.showModal();
  };

  // The small one picks up where the enlarged one stopped.
  const close = () => {
    const time = large.current?.currentTime;
    if (time) clips.current[playing].currentTime = time;
    setPlaying(null);
  };

  // public/media holds each clip (video-1, video-2…) and its cover frame.
  const clip = (i, title, cover = "") => (
    <div className="relative aspect-video overflow-hidden bg-black">
      {/* The cover fills the box; once playing, the vertical clip is shown whole. */}
      <video
        ref={(node) => { clips.current[i] = node; }}
        controls={started.includes(i)}
        playsInline
        preload="none"
        poster={`/media/video-${i + 1}.jpg`}
        src={`/media/video-${i + 1}.mp4`}
        aria-label={title}
        onPlay={() => onPlay(i)}
        className={`h-full w-full ${started.includes(i) ? "object-contain" : `object-cover ${cover}`}`}
      />
      {!started.includes(i) && (
        <button
          type="button"
          aria-label={`${t("media.play")}: ${title}`}
          onClick={() => clips.current[i].play()}
          className="absolute inset-0 grid place-items-center"
        >
          <span className="grid size-14 place-items-center rounded-full bg-accent text-accent-foreground">
            <Play className="size-6" />
          </span>
        </button>
      )}
      <button
        type="button"
        aria-label={`${t("media.expand")}: ${title}`}
        title={t("media.expand")}
        onClick={() => open(i)}
        className="absolute right-2 top-2 rounded-full bg-black/70 p-2 text-white hover:bg-accent hover:text-accent-foreground"
      >
        <Maximize2 className="size-4" />
      </button>
    </div>
  );

  return (
    <section id="media" onPlayCapture={pauseRest} className="border-t border-border/60 py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4">
        <h2 data-reveal className="text-3xl uppercase sm:text-4xl lg:text-5xl">{t("media.title")}</h2>
        <p className="mt-4 max-w-2xl text-muted-foreground">{t("media.subtitle")}</p>

        <article data-reveal className="glass-card mt-12 p-8">
          <h3 className="flex items-center gap-2 font-display text-xl uppercase">
            <Play className="size-5 text-accent" /> {t("media.guerrillaTitle")}
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">{t("media.guerrillaText")}</p>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {titles.map((title, i) => (
              <div key={title}>
                <div className="overflow-hidden rounded-xl border border-border">{clip(i, title)}</div>
                <p className="mt-3 font-semibold">{title}</p>
              </div>
            ))}
          </div>
        </article>

        {/* Native modal, like the daily deed: closes with Escape or a click outside the video. */}
        <dialog
          ref={popup}
          onClose={close}
          onClick={() => popup.current.close()}
          aria-label={titles[playing] ?? interview}
          className="m-auto cursor-zoom-out bg-transparent p-0 backdrop:bg-black/85"
        >
          {playing !== null && (
            <video
              ref={large}
              controls
              autoPlay
              playsInline
              poster={`/media/video-${playing + 1}.jpg`}
              src={`/media/video-${playing + 1}.mp4`}
              // Carry on from where the small one was.
              onLoadedMetadata={(event) => { event.currentTarget.currentTime = clips.current[playing].currentTime; }}
              onClick={(event) => event.stopPropagation()}
              className="h-[min(90vh,160vw)] w-auto max-w-[95vw] cursor-auto rounded-xl bg-black"
            />
          )}
          <button type="button" aria-label={t("manual.close")} className="absolute right-2 top-2 rounded-full bg-black/70 p-2 text-white">
            <X className="size-5" />
          </button>
        </dialog>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <article data-reveal className="glass-card p-8">
            <h3 className="flex items-center gap-2 font-display text-xl uppercase">
              <Radio className="size-5 text-accent" /> {t("media.spacesTitle")}
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">{t("media.spacesText")}</p>
            <div className="mt-6">
              <SpacesPlayer />
            </div>
          </article>

          <article data-reveal style={{ "--delay": `${1 * 0.12}s` }} className="glass-card p-8">
            <h3 className="flex items-center gap-2 font-display text-xl uppercase">
              <Mic className="size-5 text-accent" /> {t("media.journalismTitle")}
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">{t("media.journalismText")}</p>
            <div className="mt-6 overflow-hidden rounded-xl border border-border">
              {clip(titles.length, interview, "object-[center_40%]")}
            </div>
            <p className="mt-3 font-semibold">{interview}</p>
          </article>
        </div>
      </div>
    </section>
  );
};

export default MediaSection;
