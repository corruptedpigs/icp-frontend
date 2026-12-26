"use client";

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

function HomePage() {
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
