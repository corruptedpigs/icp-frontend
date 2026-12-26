"use client";

import { useEffect } from "react";
import StoryBackdrop from "../../ui/components/homepage/StoryBackdrop";
import HeroSection from "../../ui/components/homepage/HeroSection";
import GamesSection from "../../ui/components/homepage/GamesSection";
import ManualSection from "../../ui/components/homepage/ManualSection";
import BurnSection from "../../ui/components/homepage/BurnSection";
import PioneersSection from "../../ui/components/homepage/PioneersSection";
import MediaSection from "../../ui/components/homepage/MediaSection";
import EnterSection from "../../ui/components/homepage/EnterSection";
import NewFooter from "../../ui/components/homepage/NewFooter";
import { useIsPhone } from "../../ui/components/homepage/useIsPhone";

// Section ids are Portuguese; accept the English names as aliases too.
const HASH_ALIASES = {
  top: "topo",
  games: "jogos",
  pioneers: "pioneiros",
  enter: "entrar",
  community: "comunidade",
}

// Scrolls to the section named in the URL hash. Sections may render after
// the translations load, so the native anchor jump misses them: retry briefly.
function useHashScroll() {
  useEffect(() => {
    let timer
    const go = () => {
      clearTimeout(timer)
      const raw = decodeURIComponent(window.location.hash.slice(1))
      if (!raw) return
      const id = HASH_ALIASES[raw.toLowerCase()] || raw
      let tries = 0
      const attempt = () => {
        const el = document.getElementById(id)
        if (el) {
          el.scrollIntoView({ behavior: "smooth" })
        } else if (tries++ < 40) {
          timer = setTimeout(attempt, 100)
        }
      }
      attempt()
    }
    go()
    window.addEventListener("hashchange", go)
    return () => {
      clearTimeout(timer)
      window.removeEventListener("hashchange", go)
    }
  }, [])
}

function HomePage() {
  useHashScroll();
  const phone = useIsPhone();

  return (
    <>
      <HeroSection />
      <div className="story">
        <StoryBackdrop />
        <GamesSection />
        <ManualSection />
        <BurnSection />
        {!phone && <NewFooter />}
      </div>
      {/* On phones everything from the second view follows on this page. */}
      {phone && (
        <>
          <PioneersSection />
          <div className="story">
            <StoryBackdrop />
            <MediaSection />
            <EnterSection />
            <NewFooter />
          </div>
        </>
      )}
    </>
  );
}

export default HomePage;
