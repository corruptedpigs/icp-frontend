"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import StoryBackdrop from "../../../ui/components/homepage/StoryBackdrop";
import MediaSection from "../../../ui/components/homepage/MediaSection";
import EnterSection from "../../../ui/components/homepage/EnterSection";
import NewFooter from "../../../ui/components/homepage/NewFooter";
import { isPhone } from "../../../ui/components/homepage/useIsPhone";

// The second view: the way into the game at the top, then the furnace, the lava
// and the hoofprints of the first view.
function PioneersPage() {
  const router = useRouter();

  // Phones have these sections on the first page.
  useEffect(() => {
    if (isPhone()) router.replace(`/${window.location.hash || "#pioneiros"}`);
  }, [router]);

  return (
    <>
      <EnterSection />
      <div className="story">
        <StoryBackdrop />
        <MediaSection />
        <NewFooter />
      </div>
    </>
  );
}

export default PioneersPage;
