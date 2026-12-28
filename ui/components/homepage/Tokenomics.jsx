"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import { useTranslations } from "../../../app/components/LanguageContext";
import { COINK_ADDRESS, POLYGON_EXPLORER_URL } from "../../../app/utils/web3Config";

export const COINK_CODE_URL = `${POLYGON_EXPLORER_URL}address/${COINK_ADDRESS}#code`;

export const COINK_TOTAL_SUPPLY = "22779888555337777";

// The reserves written in the COINK contract's constructor, largest first.
export const RESERVES = [
  { key: "game", amount: "8314166640432130", pct: "36.50" },
  { key: "social", amount: "5497551442064137", pct: "24.13" },
  { key: "airdrops", amount: "2711083330947799", pct: "11.90" },
  { key: "development", amount: "2161080141436955", pct: "9.49" },
  { key: "marketing", amount: "1087972604333698", pct: "4.78" },
  { key: "institutions", amount: "1018033988555808", pct: "4.47" },
  { key: "retail", amount: "1000000000749894", pct: "4.39" },
  { key: "vcs", amount: "456040333777130", pct: "2.00" },
  { key: "seed", amount: "300813314608369", pct: "1.32" },
  { key: "founders", amount: "232812345678915", pct: "1.02" },
  { key: "reserveFund", amount: "331694471114", pct: "0.0015" },
  { key: "liquidity", amount: "2718281828", pct: "0.00001" },
];

const Tokenomics = () => {
  const { t, locale } = useTranslations();
  const [copied, setCopied] = useState(false);
  // BigInt: these amounts are too large for a Number to hold exactly.
  const amount = (value) => BigInt(value).toLocaleString(locale === "pt" ? "pt-PT" : "en-US");
  const percent = (value) => (locale === "pt" ? value.replace(".", ",") : value);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(COINK_ADDRESS);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the address is on screen to select by hand.
    }
  };

  return (
    <div id="tokenomics" data-reveal className="glass-card p-8">
      <h3 className="text-2xl uppercase">{t("burn.tokenTitle")}</h3>
      <p className="mt-3 text-sm text-muted-foreground">{t("burn.tokenText")}</p>
      <p className="mt-3 text-sm">
        <span className="text-muted-foreground">{t("burn.tokenTotal")}: </span>
        <span className="font-semibold tabular-nums">{amount(COINK_TOTAL_SUPPLY)} COINK</span>
      </p>

      <ul className="mt-8 space-y-4">
        {RESERVES.map((reserve, i) => (
          <li key={reserve.key} data-reveal style={{ "--delay": `${i * 0.05}s` }}>
            <div className="flex items-baseline justify-between gap-4">
              <span className="font-semibold">{t(`burn.reserves.${reserve.key}`)}</span>
              <span className="font-display text-xl text-accent">{percent(reserve.pct)}%</span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
              <div
                data-fill
                className="h-full rounded-full"
                style={{ width: `${reserve.pct}%`, backgroundImage: "var(--gradient-heat)" }}
              />
            </div>
            <p className="mt-1 text-xs tabular-nums text-muted-foreground">{amount(reserve.amount)} COINK</p>
          </li>
        ))}
      </ul>

      <div className="mt-8 rounded-xl border border-border bg-background/60 p-4">
        <p className="text-sm text-muted-foreground">{t("burn.contractLabel")}</p>
        <p className="mt-1 break-all font-mono text-xs">{COINK_ADDRESS}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
            {t(copied ? "burn.contractCopied" : "burn.contractCopy")}
          </button>
          <a
            href={COINK_CODE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-accent px-3 py-1.5 text-xs text-accent transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            {t("burn.contractView")} <ExternalLink className="size-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};

export default Tokenomics;
