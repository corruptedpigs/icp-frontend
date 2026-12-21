/* eslint-disable @next/next/no-img-element */

'use client';

import HeroSection from "../ui/components/homepage/HeroSection"
import GamesSection from "../ui/components/homepage/GamesSection"
import ManualSection from "../ui/components/homepage/ManualSection"
import BurnSection from "../ui/components/homepage/BurnSection"
import PioneersSection from "../ui/components/homepage/PioneersSection"
import MediaSection from "../ui/components/homepage/MediaSection"
import EnterSection from "../ui/components/homepage/EnterSection"
import NewNavbar from "../ui/components/homepage/NewNavbar"
import NewFooter from "../ui/components/homepage/NewFooter"
import ScrollMotion from "../ui/components/homepage/ScrollMotion"

import styles from "../styles/Home.module.css"
import { useEffect } from "react"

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
  useHashScroll()
  return (
    <div className={styles.container}>
      <main className={styles.main}>
        <ScrollMotion />
        <NewNavbar />
        <HeroSection />
        <GamesSection />
        <ManualSection />
        <BurnSection />
        <PioneersSection />
        <MediaSection />
        <EnterSection />
        <NewFooter />
      </main>
    </div>
  )
}

export default HomePage
