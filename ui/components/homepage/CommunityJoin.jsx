"use client";

import { Construction, ExternalLink } from "lucide-react";
import { useTranslations } from "../../../app/components/LanguageContext";

// "soon" marks a community that is still under construction: it opens nothing.
const COMMUNITIES = [
  { name: "Discord", url: "https://discord.gg/mX4hDzyYPT", soon: true },
  { name: "WhatsApp", url: "", soon: true },
  { name: "Telegram", url: "https://t.me/cpigsgame" },
];

// The social networks, shown with them in the footers only.
const SOCIAL = [
  { name: "X", url: "https://x.com/CorruptedPigs" },
  { name: "TikTok", url: "", soon: true, note: "footer.soon" },
];

// Yellow and black tape, as on a building site.
const TAPE = "repeating-linear-gradient(-45deg, #ffc22d 0 8px, #15101f 8px 16px)";

// Phones show the whole invitation; the desktop footer takes only the buttons,
// and the phone footer only the social networks.
export default function CommunityJoin({ buttonsOnly = false, socialOnly = false }) {
  const { t } = useTranslations();

  let shown = COMMUNITIES;
  if (buttonsOnly) shown = [...SOCIAL, ...COMMUNITIES];
  if (socialOnly) shown = SOCIAL;

  const buttons = (
      <div className="flex flex-wrap justify-center gap-4">
        {shown.map(({ name, url, soon, note = "enter.soon" }) =>
          soon ? (
            <span
              key={name}
              aria-disabled="true"
              className="relative inline-flex cursor-not-allowed items-center gap-2 overflow-hidden rounded-lg border border-dashed border-accent/70 bg-background/80 px-6 pb-3 pt-4 text-sm font-bold uppercase tracking-wider text-accent"
            >
              <span className="absolute inset-x-0 top-0 h-1.5" style={{ background: TAPE }} aria-hidden="true" />
              <Construction className="size-4" aria-hidden="true" />
              {name}
              <span className="text-[0.65rem] font-medium normal-case tracking-normal text-muted-foreground">
                {t(note)}
              </span>
            </span>
          ) : (
            <a
              key={name}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 [text-shadow:none] text-sm font-bold uppercase tracking-wider text-accent-foreground transition-colors hover:bg-accent/90"
              style={{ boxShadow: "var(--shadow-gold)" }}
            >
              {name} <ExternalLink className="size-4" />
            </a>
          ),
        )}
      </div>
  );
  if (buttonsOnly || socialOnly) return buttons;

  return (
    <div data-reveal className="mt-16">
      <h3 className="text-2xl uppercase sm:text-3xl">{t("enter.communityTitle")}</h3>
      <p className="mx-auto mt-4 max-w-2xl text-foreground">{t("enter.communityText")}</p>
      <div className="mt-8">{buttons}</div>
    </div>
  );
}
