"use client";

import { useState, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useMute } from "../../../app/components/mute_context";
import { Menu, X, Volume2, VolumeX } from "lucide-react";
import { useTranslations } from "../../../app/components/LanguageContext";
import LanguageToggle from "../../../app/components/LanguageToggle";
import { changeView } from "./ViewCurtain";
import { useIsPhone } from "./useIsPhone";
import Link from 'next/link';
import FullscreenButton from "./FullscreenButton";
import { isFlagUnlocked } from '../../../app/utils/featureFlags';

// `view` is the landing page each section is on.
const navItems = [
  { key: "games", id: "jogos", view: "/" },
  { key: "manual", id: "manual", view: "/" },
  { key: "burn", id: "burn", view: "/" },
  { key: "pioneers", id: "pioneiros", view: "/pioneiros" },
  { key: "media", id: "media", view: "/pioneiros" },
  { key: "enter", id: "entrar", view: "/pioneiros" },
];

// Desktop keeps a shorter menu; the single page on phones has the whole list
// above, plus the charities.
const desktopItems = ["games", "manual", "enter", "media", "oinknomics"].map((key) => {
  // Desktop name for the burn section.
  if (key === "oinknomics") return { key, id: "burn-titulo", view: "/" };
  const item = navItems.find((entry) => entry.key === key);
  // "Games" opens on the sentence below the card carousel.
  return key === "games" ? { ...item, id: "jogos-titulo" } : item;
});

const NewNavbar = () => {
  const phone = useIsPhone();
  const items = phone ? navItems : desktopItems;
  const { t, ready } = useTranslations();
  const [scrolled, setScrolled] = useState(false);
  // Arrived through a link: stay light until the visitor moves the page.
  const [arrived, setArrived] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isMuted, toggleMute } = useMute();
  const soundOn = !isMuted;
  const [coinkUnlocked, setCoinkUnlocked] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const wanted = useRef(null); // section to scroll to once its view is shown

  // Sections appear after the translations load, so wait a moment for them.
  useEffect(() => {
    if (!ready) return;
    const id = wanted.current || window.location.hash.slice(1);
    if (!id) return;
    const timer = window.setTimeout(() => {
      // Straight there when arriving from the other view, behind the curtain.
      document.getElementById(id)?.scrollIntoView({ behavior: wanted.current ? "instant" : "smooth" });
      wanted.current = null;
    }, 300);
    return () => window.clearTimeout(timer);
  }, [pathname, ready]);

  useEffect(() => {
    const update = () => setCoinkUnlocked(isFlagUnlocked('coink'));
    update();
    window.addEventListener('storage', update);
    return () => {
      window.removeEventListener('storage', update);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const follow = (e) => {
      if (e.target.closest?.("header nav button, footer a")) setArrived(true);
    };
    const release = () => setArrived(false);
    const moves = ["wheel", "touchmove", "keydown", "pointerdown"];
    moves.forEach((type) => window.addEventListener(type, release, { capture: true, passive: true }));
    document.addEventListener("click", follow, true);
    return () => {
      moves.forEach((type) => window.removeEventListener(type, release, { capture: true }));
      document.removeEventListener("click", follow, true);
    };
  }, []);

  if (!ready) return null;

  // Phones have no tint of their own at the top, so they darken as before.
  const dark = scrolled && (phone || !arrived);

  const goTo = ({ id, view }) => {
    const section = document.getElementById(id);
    if (section) section.scrollIntoView({ behavior: "smooth" });
    else {
      wanted.current = id;
      if (!changeView(view)) router.push(view);
    }
    setMobileOpen(false);
  };

  return (
    <header className={`fixed inset-x-0 top-0 z-40 border-b transition-all duration-300 ${dark ? "border-border/40 bg-background/60 backdrop-blur-xl" : "border-transparent bg-transparent lg:bg-background/20 lg:backdrop-blur-[2px]"}`}>
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
        <Link
          href="/"
          onClick={(e) => {
            if (pathname === "/" || e.ctrlKey || e.metaKey || e.shiftKey) return;
            if (changeView("/")) e.preventDefault();
          }}
          className="flex shrink-0 items-center gap-3"
        >
          <img
            src="/logo.png"
            alt="CPigs"
            className="h-10 w-auto md:h-14"
            style={{ filter: "drop-shadow(0 0 3px rgba(13,11,20,0.9)) drop-shadow(0 0 10px rgba(255,51,187,0.35))" }}
          />
          <span className="font-display text-2xl tracking-wider text-accent text-glow-gold md:hidden">CPigs</span>
          <span className="hidden max-w-[13rem] text-sm font-bold leading-snug xl:max-w-[18rem] xl:text-lg text-accent [text-shadow:0_1px_2px_rgba(13,11,20,1),0_0_10px_rgba(13,11,20,0.95)] md:block">{t("nav.brand")}</span>
        </Link>

        <nav className="top-menu mx-auto hidden items-center gap-4 text-center lg:flex xl:gap-7 xl:whitespace-nowrap">
          {coinkUnlocked && <Link href="/coink-console" className="font-heading text-xs uppercase tracking-wider text-primary">COINK Console</Link>}
          {phone && <Link href="/charities" className="font-heading text-xs uppercase tracking-wider text-muted-foreground transition-colors hover:text-primary">{t("nav.charities")}</Link>}
          {items.map((item) => (
            <button
              key={item.key}
              onClick={() => goTo(item)}
              className="font-heading text-xs uppercase tracking-wide text-foreground transition-colors hover:text-primary xl:text-sm"
            >
              {t(`nav.${item.key}`)}
            </button>
          ))}
        </nav>

        <button
          onClick={toggleMute}
          className={`ml-auto grid size-9 place-items-center rounded-full border backdrop-blur-md transition-all lg:ml-4 ${
            soundOn
              ? "border-accent/60 bg-accent/15 text-accent shadow-[0_0_18px_rgba(255,194,45,0.45)]"
              : "border-border/60 bg-white/[0.04] text-muted-foreground hover:text-foreground"
          }`}
          aria-label={soundOn ? t("nav.soundOff") : t("nav.soundOn")}
        >
          {soundOn ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
        </button>

        <LanguageToggle />

        <FullscreenButton />

        <button
          className="lg:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Menu"
        >
          {mobileOpen ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {mobileOpen && (
        <nav className="border-t border-border/40 bg-background/90 px-4 pb-4 backdrop-blur-xl lg:hidden">
          {coinkUnlocked && <Link href="/coink-console" className="block py-3 font-heading text-xs uppercase tracking-wider text-primary">COINK Console</Link>}
          {phone && <Link href="/charities" onClick={() => setMobileOpen(false)} className="block w-full border-b border-border/40 py-3 text-left font-heading text-xs uppercase tracking-wider text-muted-foreground">{t("nav.charities")}</Link>}
          {items.map((item) => (
            <button
              key={item.key}
              onClick={() => goTo(item)}
              className="block w-full border-b border-border/40 py-3 text-left font-heading text-xs uppercase tracking-wider text-muted-foreground"
            >
              {t(`nav.${item.key}`)}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
};

export default NewNavbar;
