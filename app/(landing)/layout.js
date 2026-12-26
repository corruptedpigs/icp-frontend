"use client";

import NewNavbar from "../../ui/components/homepage/NewNavbar";
import ScrollMotion from "../../ui/components/homepage/ScrollMotion";
import ViewCurtain from "../../ui/components/homepage/ViewCurtain";
import HoofTrail from "../../ui/components/homepage/HoofTrail";
import NewFooter from "../../ui/components/homepage/NewFooter";
import { useIsPhone } from "../../ui/components/homepage/useIsPhone";
import { usePathname } from "next/navigation";
import styles from "../../styles/Home.module.css";

// The views of the site: the two landing ones and the games. The navbar lives
// here so that the music keeps playing when moving between them.
export default function LandingLayout({ children }) {
  const pathname = usePathname();
  const phone = useIsPhone();
  const games = pathname?.startsWith("/games");
  // A match has the whole screen to itself, and on phones so does the games page.
  const bare = /^\/games\/[^/]+/.test(pathname ?? "") || (games && phone);

  // The same elements in every case: swapping them would remount the game session.
  return (
    <div className={bare ? undefined : styles.container}>
      <main className={bare ? undefined : styles.main}>
        {!bare && <ScrollMotion />}
        {!bare && <NewNavbar />}
        {children}
        {!bare && games && <NewFooter />}
        {!bare && <HoofTrail />}
        <ViewCurtain />
      </main>
    </div>
  );
}
