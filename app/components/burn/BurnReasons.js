"use client";

import Link from "next/link";
import { useTranslations } from "../LanguageContext";
import { BURN_POWER_BONUS, interpolate } from "../../utils/burn";

/** The two reasons to burn: fund a cause, and power up the remaining cards. */
export default function BurnReasons({ cardCount = null }) {
  const { t } = useTranslations();
  const showLive = Number.isFinite(cardCount) && cardCount > 1;

  return (
    <section aria-labelledby="burn-why" className="mb-8">
      <h2 id="burn-why" className="mb-4 font-display text-3xl tracking-wider text-white">{t("burnPage.whyTitle")}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <article className="rounded-xl border border-pink-500/30 bg-black/40 p-5 backdrop-blur-md">
          <h3 className="mb-2 font-heading text-lg uppercase tracking-wider text-primary">❤️ {t("burnPage.causeTitle")}</h3>
          <p className="text-sm leading-relaxed text-purple-200/80">{t("burnPage.causeText")}</p>
          <Link href="/charities" className="mt-3 inline-block font-heading text-xs uppercase tracking-wider text-primary hover:underline">
            {t("burnPage.causeLink")} →
          </Link>
        </article>
        <article className="rounded-xl border border-yellow-400/30 bg-black/40 p-5 backdrop-blur-md">
          <h3 className="mb-2 font-heading text-lg uppercase tracking-wider text-accent">🔥 {t("burnPage.powerTitle")}</h3>
          <p className="text-sm leading-relaxed text-purple-200/80">
            {interpolate(t("burnPage.powerText"), { bonus: BURN_POWER_BONUS })}
          </p>
          {showLive && (
            <p data-testid="burn-power-live" className="mt-3 text-sm font-semibold text-yellow-300">
              {interpolate(t("burnPage.powerLive"), {
                count: cardCount,
                remaining: cardCount - 1,
                gain: (cardCount - 1) * BURN_POWER_BONUS,
              })}
            </p>
          )}
        </article>
      </div>
      <p className="mt-4 text-sm text-purple-200/70">{t("burnPage.both")} {t("burnPage.unlock")}</p>
      <p role="note" className="mt-3 rounded-lg border border-red-400/40 bg-red-500/10 px-4 py-2 text-sm text-red-200">
        ⚠️ {t("burnPage.permanent")}
      </p>
    </section>
  );
}
