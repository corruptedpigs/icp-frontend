"use client";

import { useState } from "react";
import { useTranslations } from "./LanguageContext";
import { POLYGON_EXPLORER_URL } from "../utils/web3Config";

export const shortAddress = (a) => (a && a.length > 12 ? `${a.slice(0, 6)}…${a.slice(-4)}` : a || "");

export default function CharityCard({ charity, specimen }) {
  const { t } = useTranslations();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(charity.wallet_address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <article className="flex flex-col gap-3 rounded-xl border border-border/40 bg-black/40 p-5 backdrop-blur-md">
      <div className="flex flex-wrap items-center gap-2">
        {charity.highlighted && (
          <span className="rounded-full border border-accent/40 bg-accent/10 px-2 py-0.5 font-heading text-[10px] uppercase tracking-wider text-accent">
            {t("charities.highlighted")}
          </span>
        )}
        {specimen && (
          <span className="rounded-full border border-yellow-400/50 bg-yellow-400/10 px-2 py-0.5 font-heading text-[10px] uppercase tracking-wider text-yellow-300">
            {t("charities.specimenBadge")}
          </span>
        )}
      </div>
      <h2 className="font-display text-2xl tracking-wide text-white">{charity.name}</h2>
      {charity.sector && (
        <p className="font-heading text-xs uppercase tracking-wider text-primary">{charity.sector}</p>
      )}
      {charity.description && <p className="text-sm leading-relaxed text-purple-200/70">{charity.description}</p>}
      {charity.address && <p className="text-xs text-purple-300/60">{charity.address}</p>}
      <div className="mt-auto flex flex-wrap items-center gap-3 pt-2">
        <code className="rounded bg-white/5 px-2 py-1 font-mono text-xs text-purple-200/80" title={charity.wallet_address}>
          {shortAddress(charity.wallet_address)}
        </code>
        <button onClick={copy} className="font-heading text-xs uppercase tracking-wider text-muted-foreground hover:text-primary">
          {copied ? t("charities.copied") : t("charities.copy")}
        </button>
        <a
          href={`${POLYGON_EXPLORER_URL}address/${charity.wallet_address}`}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto font-heading text-xs uppercase tracking-wider text-primary hover:underline"
        >
          {t("charities.viewTransactions")} ↗
        </a>
      </div>
    </article>
  );
}
