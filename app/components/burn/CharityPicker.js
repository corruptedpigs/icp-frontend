"use client";

import { useTranslations } from "../LanguageContext";

/** Radio list of associations from /api/v1/charities. */
export default function CharityPicker({ status, charities = [], selectedId, onSelect, onRetry, disabled = false }) {
  const { t } = useTranslations();

  if (status === "loading") return <p className="text-purple-300/60">{t("burnPage.loadingCharities")}</p>;
  if (status === "error") {
    return (
      <div className="flex items-center gap-3">
        <p className="text-pink-300">{t("burnPage.charitiesError")}</p>
        <button type="button" onClick={onRetry} className="font-heading text-xs uppercase tracking-wider text-primary hover:underline">
          {t("burnPage.retry")}
        </button>
      </div>
    );
  }
  if (charities.length === 0) return <p className="text-purple-300/60">{t("burnPage.noCharities")}</p>;

  return (
    <div role="radiogroup" aria-label={t("burnPage.step2")} className="grid gap-3 sm:grid-cols-2">
      {charities.map((c) => {
        const selected = String(c.id) === String(selectedId);
        return (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={selected}
            data-testid={`burn-charity-${c.id}`}
            disabled={disabled}
            onClick={() => onSelect(String(c.id))}
            className={[
              "flex flex-col items-start gap-1 rounded-xl border bg-black/40 p-4 text-left backdrop-blur-md transition-colors",
              "disabled:cursor-not-allowed disabled:opacity-60",
              selected ? "border-primary ring-2 ring-primary/60" : "border-border/40 hover:border-primary/50",
            ].join(" ")}
          >
            <span className="font-display text-xl tracking-wide text-white">{c.name}</span>
            {c.sector && <span className="font-heading text-[11px] uppercase tracking-wider text-primary">{c.sector}</span>}
            {c.description && <span className="line-clamp-2 text-xs text-purple-200/70">{c.description}</span>}
          </button>
        );
      })}
    </div>
  );
}
