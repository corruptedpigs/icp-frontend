"use client";

import { Flame, Mic, Radio } from "lucide-react";
import { useTranslations } from "../../../app/components/LanguageContext";
import SpacesPlayer from "./SpacesPlayer";
import Causes from "./Causes";
import { useIsPhone } from "./useIsPhone";

const MediaSection = () => {
  const { t, ready } = useTranslations();
  const phone = useIsPhone();
  if (!ready) return null;

  const videos = t("media.videos");
  const titles = Array.isArray(videos) ? videos : [];
  const interview = t("media.interviewTitle"); // the clip after the street ones

  // public/media holds the first frame of each clip (video-1, video-2…). The
  // clips themselves are left out of the repo for now.
  const thumbnail = (i) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/media/video-${i + 1}.jpg`}
      alt=""
      loading="lazy"
      className="mx-auto w-[200px] rounded-xl border border-border"
    />
  );

  return (
    <section id="media" className="border-t border-border/60 py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4">
        <h2 data-reveal className="text-3xl uppercase sm:text-4xl lg:text-5xl">{t("media.title")}</h2>
        <p className="mt-4 max-w-2xl text-muted-foreground">{t("media.subtitle")}</p>

        <article data-reveal className="glass-card mt-12 p-8">
          <h3 className="flex items-center justify-center gap-2 font-display text-2xl uppercase">
            <Flame className="size-6 text-accent" /> {t("media.guerrillaTitle")}
          </h3>
          <p className="mt-2 text-center text-base text-foreground">{t("media.guerrillaText")}</p>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {titles.map((title, i) => (
              <div key={title} className="text-center">
                {thumbnail(i)}
                <p className="mt-3 font-semibold">{title}</p>
              </div>
            ))}
          </div>
        </article>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <article data-reveal className="glass-card p-8">
            <h3 className="flex items-center justify-center gap-2 font-display text-xl uppercase">
              <Radio className="size-5 text-accent" /> {t("media.spacesTitle")}
            </h3>
            <p className="mt-2 text-center text-sm text-muted-foreground">{t("media.spacesText")}</p>
            <div className="mt-6">
              <SpacesPlayer />
            </div>
          </article>

          <article data-reveal style={{ "--delay": `${1 * 0.12}s` }} className="glass-card p-8">
            <h3 className="flex items-center justify-center gap-2 font-display text-xl uppercase">
              <Mic className="size-5 text-accent" /> {t("media.journalismTitle")}
            </h3>
            <p className="mt-2 text-center text-sm text-muted-foreground">{t("media.journalismText")}</p>
            <div className="mt-6 text-center">
              {thumbnail(titles.length)}
              <p className="mt-3 font-semibold">{interview}</p>
            </div>
          </article>
        </div>

        {/* Larger screens only. */}
        {!phone && <Causes />}
      </div>
    </section>
  );
};

export default MediaSection;
