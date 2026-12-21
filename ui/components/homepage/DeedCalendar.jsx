"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "../../../app/components/LanguageContext";
import { fromKey, toKey } from "./deeds";

const arrowClass = "rounded p-1 hover:text-accent disabled:opacity-30 disabled:hover:text-inherit";

// Month grid; only the days in `marked` (those with a deed) can be chosen.
const DeedCalendar = ({ selected, days, marked, onSelect }) => {
  const first = days[0];
  const last = days[days.length - 1];
  const { t, locale } = useTranslations();
  const [month, setMonth] = useState(() => {
    const date = fromKey(selected);
    return new Date(date.getFullYear(), date.getMonth(), 1);
  });

  const year = month.getFullYear();
  const index = month.getMonth();
  const length = new Date(year, index + 1, 0).getDate();
  const offset = (month.getDay() + 6) % 7; // weeks start on Monday
  // 1 January 2024 was a Monday.
  const weekdays = Array.from({ length: 7 }, (_, i) =>
    new Date(2024, 0, i + 1).toLocaleDateString(locale, { weekday: "narrow" })
  );

  return (
    <div
      role="dialog"
      aria-label={t("manual.openCalendar")}
      className="absolute left-1/2 top-full z-20 mt-2 w-64 -translate-x-1/2 rounded-xl border border-border bg-card p-3 shadow-2xl"
    >
      <div className="flex items-center justify-between">
        <button
          type="button"
          aria-label={t("manual.prevMonth")}
          disabled={toKey(month) <= first}
          onClick={() => setMonth(new Date(year, index - 1, 1))}
          className={arrowClass}
        >
          <ChevronLeft className="size-4" />
        </button>
        <span className="block text-sm font-bold first-letter:uppercase">
          {month.toLocaleDateString(locale, { month: "long", year: "numeric" })}
        </span>
        <button
          type="button"
          aria-label={t("manual.nextMonth")}
          disabled={toKey(new Date(year, index + 1, 1)) > last}
          onClick={() => setMonth(new Date(year, index + 1, 1))}
          className={arrowClass}
        >
          <ChevronRight className="size-4" />
        </button>
      </div>

      <div className="mt-2 grid grid-cols-7 gap-1 text-center text-xs">
        {weekdays.map((name, i) => (
          <span key={i} className="uppercase text-muted-foreground">{name}</span>
        ))}
        {Array.from({ length: offset }, (_, i) => <span key={`blank-${i}`} />)}
        {Array.from({ length }, (_, i) => {
          const key = toKey(new Date(year, index, i + 1));
          return (
            <button
              key={key}
              type="button"
              aria-label={fromKey(key).toLocaleDateString(locale, { dateStyle: "long" })}
              aria-pressed={key === selected}
              disabled={!marked[key] || key > last}
              onClick={() => onSelect(key)}
              className={`rounded py-1 disabled:opacity-25 ${
                key === selected ? "bg-accent font-bold text-accent-foreground" : "enabled:hover:bg-accent/20"
              }`}
            >
              {i + 1}
            </button>
          );
        })}
      </div>

      <button type="button" onClick={() => onSelect(last)} className="mt-2 w-full text-xs text-accent hover:underline">
        {t("manual.latest")}
      </button>
    </div>
  );
};

export default DeedCalendar;
