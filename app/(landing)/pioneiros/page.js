"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import MediaSection from "../../../ui/components/homepage/MediaSection";
import EnterSection from "../../../ui/components/homepage/EnterSection";
import NewFooter from "../../../ui/components/homepage/NewFooter";
import { isPhone } from "../../../ui/components/homepage/useIsPhone";

// The second view: the way into the game at the top, all over one tall picture:
// the room, and the vault under it.
function PioneersPage() {
  const router = useRouter();

  // Phones have these sections on the first page.
  useEffect(() => {
    if (isPhone()) router.replace(`/${window.location.hash || "#pioneiros"}`);
  }, [router]);

  return (
    <>
      <div className="vault-page">
        <EnterSection />
        <div className="story">
          <MediaSection />
          <NewFooter />
        </div>
      </div>
    </>
  );
}

export default PioneersPage;
