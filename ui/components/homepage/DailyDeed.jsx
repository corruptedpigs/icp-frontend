"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Upload, X } from "lucide-react";
import { useTranslations } from "../../../app/components/LanguageContext";
import DeedCalendar from "./DeedCalendar";
import { deleteDeed, fromKey, listDays, loadDeeds, saveDeed } from "./deeds";

// Without a backend, uploads and the passphrase hash live in this browser only.
// The upload button is switched off; set this to true to bring it back.
const CAN_UPLOAD = false;
const PASS_KEY = "cpigs-good-deed-pass";
const MAX_SIDE = 1200;

const sha256 = async (text) => {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
};

// Downscale to keep the stored images small.
const toDataUrl = async (file) => {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.85);
};

const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground";
const buttonClass =
  "rounded-lg bg-accent px-4 py-2 text-xs font-bold uppercase tracking-wider text-accent-foreground hover:bg-accent/90";

const arrowClass = "rounded p-1 hover:text-accent disabled:opacity-30 disabled:hover:text-inherit";

const DailyDeed = ({ today, date, setDate, deeds, uploads, setUploads, description }) => {
  const { t, locale } = useTranslations();
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [step, setStep] = useState("closed"); // closed | pass | form
  const [pass, setPass] = useState("");
  const [hasPass, setHasPass] = useState(false);
  const [file, setFile] = useState(null);
  const [text, setText] = useState("");
  const [day, setDay] = useState(date);
  const [error, setError] = useState("");
  // Remembers which day was collapsed, so every other day starts expanded. The
  // section and the enlarged view share it.
  const [collapsedDay, setCollapsedDay] = useState(null);
  const strip = useRef(null);
  const picker = useRef(null);
  const zoom = useRef(null);
  const current = useRef(date);
  current.current = date;

  const days = listDays(deeds);
  const position = days.indexOf(date);
  const summary = description?.match(/^.*?(?:[.!?](?=\s|$)|$)/m)[0].replace(/(?<!\.)\.$/, "");
  const expanded = collapsedDay !== date;

  useEffect(() => {
    if (!CAN_UPLOAD) return;
    loadDeeds(today).then(setUploads).catch(() => {});
  }, [today, setUploads]);

  // Jump the strip to a day; its scroll handler keeps `date` in step.
  const goTo = useCallback((key, list) => {
    const el = strip.current;
    el.scrollTo({ left: list.indexOf(key) * el.clientWidth });
  }, []);

  // Keep the viewed day in place when older days are added or the width changes.
  useLayoutEffect(() => {
    const align = () => goTo(current.current, days);
    align();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(align);
    observer?.observe(strip.current);
    return () => observer?.disconnect();
  }, [days.length, days[0], goTo]); // eslint-disable-line react-hooks/exhaustive-deps

  const onScroll = () => {
    const el = strip.current;
    if (!el.clientWidth) return;
    const key = days[Math.round(el.scrollLeft / el.clientWidth)];
    if (key && key !== date) setDate(key);
  };

  const select = (key) => {
    setCalendarOpen(false);
    setDate(key);
    goTo(key, days);
  };

  useEffect(() => {
    if (!calendarOpen) return;
    const close = (event) => {
      if (event.key === "Escape" || (event.type === "pointerdown" && !picker.current.contains(event.target))) {
        setCalendarOpen(false);
      }
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [calendarOpen]);

  const open = () => {
    setHasPass(Boolean(window.localStorage.getItem(PASS_KEY)));
    setPass("");
    setError("");
    setStep("pass");
  };

  const unlock = async (event) => {
    event.preventDefault();
    const hash = await sha256(pass);
    const stored = window.localStorage.getItem(PASS_KEY);
    if (stored && stored !== hash) return setError(t("manual.wrongPass"));
    if (!stored) window.localStorage.setItem(PASS_KEY, hash);
    setError("");
    setDay(date);
    setStep("form");
  };

  const publish = async (event) => {
    event.preventDefault();
    try {
      const deed = { image: await toDataUrl(file), text: text.trim() };
      await saveDeed(day, deed);
      setUploads((all) => ({ ...all, [day]: deed }));
      // Show the day just published; the strip realigns if it grew.
      setDate(day);
      current.current = day;
      if (days.includes(day)) goTo(day, days);
      setFile(null);
      setText("");
      setStep("closed");
    } catch {
      setError(t("manual.uploadError"));
    }
  };

  const remove = async () => {
    try {
      await deleteDeed(date);
      setUploads((all) => Object.fromEntries(Object.entries(all).filter(([key]) => key !== date)));
      setStep("closed");
    } catch {
      setError(t("manual.uploadError"));
    }
  };

  return (
    <article className="glass-card-gold flex flex-col overflow-hidden p-6 lg:order-2 lg:p-8">
      <h3 className="mb-4 text-center text-2xl uppercase">{t("manual.deedTitle")}</h3>

      <div ref={picker} className="relative flex items-center justify-between gap-2">
        <button
          type="button"
          aria-label={t("manual.prevDay")}
          disabled={position <= 0}
          onClick={() => select(days[position - 1])}
          className={arrowClass}
        >
          <ChevronLeft className="size-5" />
        </button>
        <button
          type="button"
          aria-expanded={calendarOpen}
          title={t("manual.openCalendar")}
          onClick={() => setCalendarOpen((value) => !value)}
          className="inline-flex items-center gap-2 text-sm font-bold hover:text-accent"
        >
          <CalendarDays className="size-4" />
          {fromKey(date).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" })}
        </button>
        <button
          type="button"
          aria-label={t("manual.nextDay")}
          disabled={position >= days.length - 1}
          onClick={() => select(days[position + 1])}
          className={arrowClass}
        >
          <ChevronRight className="size-5" />
        </button>
        {calendarOpen && (
          <DeedCalendar
            selected={date}
            days={days}
            marked={deeds}
            onSelect={select}
          />
        )}
      </div>

      <div className="relative mt-3">
        <div
          ref={strip}
          onScroll={onScroll}
          className="flex aspect-square w-full shrink-0 snap-x snap-mandatory overflow-x-auto rounded-xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {days.map((key) => (
            <button
              key={key}
              type="button"
              aria-label={`${t("manual.enlarge")} ${key}`}
              onClick={() => zoom.current.showModal()}
              className="h-full w-full shrink-0 cursor-zoom-in snap-start"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={deeds[key].image}
                alt={`${t("manual.deedTitle")} ${key}`}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
        {/* Keyed by day so that a long text starts from the top again. */}
        <div
          key={date}
          className="absolute inset-x-2 bottom-2 max-h-[60%] overflow-y-auto rounded-lg bg-black/80 px-4 py-3 text-center text-sm leading-relaxed text-white [scrollbar-width:thin]"
        >
          <p className="whitespace-pre-line">{expanded ? description : summary}</p>
          {summary !== description && (
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setCollapsedDay(expanded ? date : null)}
              className="mt-1 text-xs font-bold uppercase tracking-wider text-accent hover:underline"
            >
              {t(expanded ? "manual.readLess" : "manual.readMore")}
            </button>
          )}
        </div>
      </div>

      {/* Native modal: centred over the page, closes with Escape or any click. */}
      <dialog
        ref={zoom}
        aria-label={t("manual.deedTitle")}
        onClick={() => zoom.current.close()}
        className="m-auto cursor-zoom-out bg-transparent p-0 backdrop:bg-black/85"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={deeds[date]?.image}
          alt={`${t("manual.deedTitle")} ${date}`}
          className="size-[min(90vw,90vh)] rounded-xl object-contain"
        />
        {/* Clicks in here do not close, so the text can be read and scrolled. */}
        {description && (
          <div
            onClick={(event) => event.stopPropagation()}
            className="absolute inset-x-3 bottom-3 max-h-[45%] cursor-auto overflow-y-auto rounded-lg bg-black/80 px-5 py-4 text-center"
          >
            <p className="whitespace-pre-line text-sm leading-relaxed text-white sm:text-base">
              {expanded ? description : summary}
            </p>
            {summary !== description && (
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setCollapsedDay(expanded ? date : null)}
                className="mt-1 text-xs font-bold uppercase tracking-wider text-accent hover:underline"
              >
                {t(expanded ? "manual.readLess" : "manual.readMore")}
              </button>
            )}
          </div>
        )}
        <button type="button" aria-label={t("manual.close")} className="absolute right-2 top-2 rounded-full bg-black/70 p-2 text-white">
          <X className="size-5" />
        </button>
      </dialog>


      {CAN_UPLOAD && step === "closed" && (
        <button
          type="button"
          onClick={open}
          className="mt-4 inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-accent"
        >
          <Upload className="size-3.5" /> {t("manual.upload")}
        </button>
      )}

      {step === "pass" && (
        <form onSubmit={unlock} className="mt-4 space-y-3">
          <label className="block text-sm">
            {t(hasPass ? "manual.passLabel" : "manual.passCreate")}
            <input
              type="password"
              required
              autoFocus
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              className={`mt-2 ${inputClass}`}
            />
          </label>
          <div className="flex items-center gap-4">
            <button type="submit" className={buttonClass}>{t("manual.enter")}</button>
            <button type="button" onClick={() => setStep("closed")} className="text-xs text-muted-foreground">
              {t("manual.cancel")}
            </button>
          </div>
        </form>
      )}

      {step === "form" && (
        <form onSubmit={publish} className="mt-4 space-y-3">
          <label className="block text-sm">
            {t("manual.dateLabel")}
            <input
              type="date"
              required
              max={today}
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className={`mt-2 ${inputClass}`}
            />
          </label>
          <label className="block text-sm">
            {t("manual.imageLabel")}
            <input
              type="file"
              accept="image/*"
              required
              onChange={(e) => setFile(e.target.files[0] ?? null)}
              className={`mt-2 ${inputClass}`}
            />
          </label>
          <label className="block text-sm">
            {t("manual.textLabel")}
            <textarea
              required
              rows={5}
              value={text}
              onChange={(e) => setText(e.target.value)}
              className={`mt-2 ${inputClass}`}
            />
          </label>
          <div className="flex flex-wrap items-center gap-4">
            <button type="submit" className={buttonClass}>{t("manual.publish")}</button>
            <button type="button" onClick={() => setStep("closed")} className="text-xs text-muted-foreground">
              {t("manual.cancel")}
            </button>
            {uploads[date] && (
              <button type="button" onClick={remove} className="text-xs text-muted-foreground underline">
                {t("manual.removeUpload")}
              </button>
            )}
          </div>
        </form>
      )}

      {error && <p role="alert" className="mt-3 text-sm text-red-400">{error}</p>}
    </article>
  );
};

export default DailyDeed;
