"use client";

import { useTranslations } from "../../../app/components/LanguageContext";

// What happened up to this round: invented text, for the mockup only. On the wide
// window it sits in the table, so sizes follow it.
const RoundStory = ({ round }) => {
  const { t } = useTranslations();

  return (
    <div aria-live="polite" className="text-center">
      <p className="text-sm font-black leading-snug text-accent md:text-[length:max(10px,1.35cqw)]">{t(`pigsFault.player.story.${round}.title`)}</p>
      <p className="mt-2 text-xs leading-relaxed text-foreground md:mt-[0.7cqw] md:text-[length:max(9px,1.05cqw)]">{t(`pigsFault.player.story.${round}.text`)}</p>
    </div>
  );
};

export default RoundStory;
