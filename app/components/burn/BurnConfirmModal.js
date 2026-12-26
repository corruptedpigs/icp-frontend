"use client";

import { useState } from "react";
import { useTranslations } from "../LanguageContext";
import { BURN_POWER_BONUS, interpolate } from "../../utils/burn";

/** Final review before the wallet is asked to sign `burn(tokenId)`. */
export default function BurnConfirmModal({ card, charity, onConfirm, onCancel }) {
  const { t } = useTranslations();
  const [understood, setUnderstood] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true" aria-labelledby="burn-confirm-title">
      <div className="w-full max-w-md rounded-2xl border border-orange-500/40 bg-[hsl(270_40%_12%)] p-6 shadow-[0_0_40px_rgba(255,120,0,0.25)]">
        <h2 id="burn-confirm-title" className="mb-4 font-display text-3xl tracking-wider text-white">{t("burnPage.confirmTitle")}</h2>
        <dl className="mb-4 space-y-2 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-purple-300/70">{t("burnPage.confirmCard")}</dt>
            <dd className="text-right text-white">{card.name || interpolate(t("burnPage.token"), { id: card.tokenId })} (#{card.tokenId})</dd>
          </div>
          {charity && (
            <div className="flex justify-between gap-4">
              <dt className="text-purple-300/70">{t("burnPage.confirmCharity")}</dt>
              <dd className="text-right text-white">{charity.name}</dd>
            </div>
          )}
          <div className="flex justify-between gap-4">
            <dt className="text-purple-300/70">{t("burnPage.confirmPower")}</dt>
            <dd className="text-right text-yellow-300">{interpolate(t("burnPage.confirmPowerValue"), { bonus: BURN_POWER_BONUS })}</dd>
          </div>
        </dl>
        <p className="mb-4 rounded-lg border border-red-400/40 bg-red-500/10 px-3 py-2 text-xs text-red-200">⚠️ {t("burnPage.permanent")}</p>
        <label className="mb-5 flex cursor-pointer items-start gap-2 text-sm text-white">
          <input type="checkbox" className="checkbox checkbox-warning checkbox-sm mt-0.5" checked={understood} onChange={(e) => setUnderstood(e.target.checked)} />
          {t("burnPage.confirmCheck")}
        </label>
        <div className="flex gap-2">
          <button type="button" onClick={onCancel} className="flex-1 rounded-xl border border-white/10 bg-white/5 py-3 font-display text-lg tracking-wide text-white hover:bg-white/10">
            {t("burnPage.cancel")}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={!understood}
            className="flex-[2] rounded-xl bg-gradient-to-r from-orange-600 to-pink-600 py-3 font-display text-lg tracking-wide text-white transition-all hover:shadow-[0_0_25px_rgba(255,120,0,0.5)] disabled:cursor-not-allowed disabled:opacity-40"
          >
            🔥 {interpolate(t("burnPage.confirmButton"), { id: card.tokenId })}
          </button>
        </div>
      </div>
    </div>
  );
}
