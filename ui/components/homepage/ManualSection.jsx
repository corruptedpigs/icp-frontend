"use client";

import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { useTranslations } from "../../../app/components/LanguageContext";
import { useGoodDeeds } from "../../../app/hooks/useGoodDeeds";
import DailyDeed from "./DailyDeed";
import DeedChat from "./DeedChat";
import TomorrowDeed from "./TomorrowDeed";
import { allDeeds, listDays, toKey } from "./deeds";

// The backend keeps the text as posted; the site shows it without hashtags
// and without a period at the end of each paragraph.
const withoutHashtags = (text = "") =>
  text.replace(/#[\p{L}\p{N}_]+/gu, "").replace(/[ \t]+$/gm, "").replace(/(?<!\.)\.$/gm, "").trim();

const ManualSection = () => {
  const { t, ready, locale } = useTranslations();
  const { deeds: published, isLoading, error, retry } = useGoodDeeds(ready ? locale : null);
  const [today] = useState(() => toKey(new Date()));
  const [selected, setDate] = useState(null);
  const [uploads, setUploads] = useState({});
  const deeds = allDeeds(published, uploads);
  const days = listDays(deeds);
  // Until a day is picked, show the newest one.
  const date = deeds[selected] ? selected : days[days.length - 1] ?? today;

  if (!ready) return null;

  return (
    <section id="manual" className="relative border-t border-border/60 py-20 lg:py-28">
      <div
        className="absolute inset-0 bg-cover bg-bottom"
        style={{ backgroundImage: "url(/manual-bg.webp)" }}
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-7xl px-4">
        <h2 className="text-3xl uppercase sm:text-4xl lg:text-5xl">{t("manual.title")}</h2>
        <p className="mt-4 max-w-2xl text-muted-foreground">{t("manual.subtitle")}</p>

        <div className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,1fr)_26rem_minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_32rem_minmax(0,1fr)]">
          {days.length > 0 ? (
            <DailyDeed today={today} date={date} setDate={setDate} deeds={deeds} uploads={uploads}
              setUploads={setUploads}
              description={withoutHashtags(deeds[date]?.text)}
            />
          ) : (
            <article className="glass-card-gold flex flex-col p-6 lg:order-2 lg:p-8">
              <h3 className="mb-4 text-center text-2xl uppercase">{t("manual.deedTitle")}</h3>
              <div className="flex aspect-square w-full flex-col items-center justify-center gap-3 text-center text-sm text-muted-foreground">
                {isLoading ? (
                  <p role="status">{t("manual.loading")}</p>
                ) : error ? (
                  <>
                    <p role="alert">{t("manual.loadError")}</p>
                    <button type="button" onClick={retry} className="text-xs font-bold uppercase tracking-wider text-accent hover:underline">
                      {t("manual.retry")}
                    </button>
                  </>
                ) : (
                  <p>{t("manual.empty")}</p>
                )}
              </div>
            </article>
          )}
          <TomorrowDeed />
          <DeedChat date={date} />
        </div>

        <div className="mt-10 flex flex-col items-center gap-4 text-center">
          <p className="max-w-2xl text-muted-foreground">{t("manual.preorderMessage")}</p>
          <a
            href="https://corruptedpigs.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-xs font-bold uppercase tracking-wider text-accent-foreground transition-colors hover:bg-accent/90"
          >
            {t("manual.preorder")} <ExternalLink className="size-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
};

export default ManualSection;
