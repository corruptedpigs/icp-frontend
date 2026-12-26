"use client";

import NewNavbar from "../../ui/components/homepage/NewNavbar";
import ScrollMotion from "../../ui/components/homepage/ScrollMotion";
import ViewCurtain from "../../ui/components/homepage/ViewCurtain";
import styles from "../../styles/Home.module.css";

// The two landing views. The navbar lives here so that the music keeps playing
// when moving between them.
export default function LandingLayout({ children }) {
  return (
    <div className={styles.container}>
      <main className={styles.main}>
        <ScrollMotion />
        <NewNavbar />
        {children}
        <ViewCurtain />
      </main>
    </div>
  );
}
