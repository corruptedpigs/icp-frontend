"use client";

import Image from "next/image";
import { useTranslations } from "../../../app/components/LanguageContext";
import CommunityJoin from "./CommunityJoin";
import PioneersJoin from "./PioneersJoin";
import { useIsPhone } from "./useIsPhone";

const EnterSection = () => {
  const { t, ready } = useTranslations();
  const phone = useIsPhone();
  if (!ready) return null;

  return (
    <section id="entrar" className="relative overflow-hidden border-t border-border/60 py-20 lg:py-28">
      {/* The room keeps its own shape at the top, however tall the section is. */}
      <div className="enter-room" aria-hidden="true" />
      <div className="relative mx-auto max-w-5xl px-4 text-center">
        <h2 data-reveal className="text-3xl uppercase sm:text-4xl lg:text-5xl">
          {t("enter.title")
            .split("NFTs")
            .flatMap((part, i) => (i ? [<span key={i} className="normal-case">NFTs</span>, part] : [part]))}
        </h2>
        {!phone && (
          <p className="mt-3 font-display text-2xl uppercase tracking-wider text-accent text-glow-gold">
            {t("pioneers.tagline")}
          </p>
        )}
        {/* Larger screens show this by the small print, at the foot. */}
        {phone && <p className="mx-auto mt-5 max-w-2xl text-foreground">{t("enter.guide")}</p>}

        <div className="mt-10 grid gap-8 sm:grid-cols-2">
          {[
            { image: "/enter-1-nft.webp", alt: t("enter.need1"), name: t("enter.need1sub") },
            { image: "/enter-3-nfts-v2.webp", alt: t("enter.need3"), name: t("enter.need3sub") },
          ].map((item, i) => (
            <figure key={item.image} data-reveal data-donate style={{ "--delay": `${i * 0.12}s` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image}
                alt={item.alt}
                className="mx-auto h-64 w-auto max-w-full object-contain drop-shadow-[0_14px_20px_rgba(0,0,0,0.6)] lg:h-80"
              />
              <figcaption className="mt-4 text-sm font-bold uppercase tracking-widest text-foreground [text-shadow:0_1px_6px_rgba(13,11,20,1)]">
                {item.name}
              </figcaption>
            </figure>
          ))}
        </div>

        {phone ? <CommunityJoin /> : <PioneersJoin guide={t("enter.guide")} />}
      </div>
    </section>
  );
};

export default EnterSection;
