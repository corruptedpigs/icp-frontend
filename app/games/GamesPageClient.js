"use client";

import { useRouter } from "next/navigation";
import ChooseGameCard from "../components/choose_game_card";
import NavbarWithConnectWallet from "../../ui/components/homepage/navbar_with_connect_wallet";
import GameHUD from "../components/GameHUD";
import { useState } from "react";
import styles from '../../styles/Game.module.css';
import { useJoinGame } from "../hooks/useJoinGame";
import { useWallet } from "../context/WalletContext";
import { useGameSession } from "../context/GameSessionContext";
import { LOGIC_ENABLED, canPlayStrength } from "../utils/gameAvailability";
import { useOptionalTranslations } from "../components/LanguageContext";
import { useIsPhone } from "../../ui/components/homepage/useIsPhone";

function getJoinErrorMessage(error) {
  const message = error?.message || "Could not join the game.";
  if (message.includes("could not coalesce error") || message.includes("address does not match")) {
    return "Wallet could not sign with the connected account. Check the selected Phantom account, reconnect, and try again.";
  }
  return message;
}

export default function GamesPageClient() {
  const router = useRouter();
  const { account, connectWallet, isConnecting } = useWallet();
  const { joinGame, isLoading, error, isWaiting } = useJoinGame();
  const { beginJoin, completeJoin, soundEnabled, setSoundEnabled } = useGameSession();
  const [joiningType, setJoiningType] = useState(null);
  const phone = useIsPhone();
  const translate = useOptionalTranslations();
  const say = (key, english) => translate?.(`gamesView.${key}`) || english;
  const busy = isLoading || isWaiting || isConnecting;

  const handleJoin = (gameType) => async (e) => {
    e.preventDefault();

    // Ensure wallet is connected first
    if (!account) {
      await connectWallet();
      return;
    }

    try {
      setJoiningType(gameType);
      beginJoin();
      const result = await joinGame(gameType);
      completeJoin({ ...result.match, matched: result.matched }, result.token);
      router.push(`/games/${gameType}`);
    } catch (err) {
      console.error("Failed to join game:", err);
    } finally {
      setJoiningType(null);
    }
  };

  const status = () =>
    isConnecting ? say("connecting", "Connecting wallet…")
      : isWaiting ? say("waiting", "Waiting for opponent…")
        : say("signing", "Signing in…");

  // Disabled modes are blurred and inert; the mode being joined shows a spinner overlay.
  function renderGameCard(gameType, image, title, enabled) {
    if (!enabled) return <ChooseGameCard bg_image_path={image} title={title} blurred={true} />;
    const joining = busy && joiningType === gameType;
    return (
      <div
        data-game={gameType}
        onClick={busy ? undefined : handleJoin(gameType)}
        className={busy ? "cursor-not-allowed" : "cursor-pointer"}
        aria-busy={joining}
        title={joining ? status() : undefined}
      >
        {joining ? (
          <div className="relative card w-[min(260px,calc(100vw-2rem))] image-full shadow-xl shadow-cyan-700 overflow-hidden">
            <img src={image} alt={`${title} Game`} className="w-full h-auto object-cover" />
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center gap-3 text-white">
              <span className="loading loading-spinner loading-lg" />
              <span className="font-mono font-bold uppercase text-center px-2">
                {status()}
              </span>
            </div>
          </div>
        ) : (
          <ChooseGameCard bg_image_path={image} title={title} link="#" />
        )}
      </div>
    );
  }

  return (
    <main className={styles.gameContainer}>
      <div style={{ backgroundImage: 'url(/background.jpeg)', backgroundSize: "cover", backgroundPosition: 'center bottom' }}>
        {/* Larger screens get these controls in the site's navbar. */}
        {phone && <NavbarWithConnectWallet show_logo={true} />}

        {error && (
          <div
            role="alert"
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 alert alert-error shadow-lg w-[calc(100vw-2rem)] max-w-lg min-w-0 max-h-[40vh] overflow-y-auto items-start"
          >
            <span className="min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere]">{getJoinErrorMessage(error)}</span>
          </div>
        )}

        <div className="hero min-h-screen">
          <div className="hero-overlay bg-opacity-60"></div>
          <div className="relative w-full h-full flex flex-col lg:flex-row items-center justify-center gap-4 lg:gap-6 px-4 sm:px-6 lg:px-8 pt-24 md:pt-36 md:pb-12">
            <div className="flex-shrink-0">
              <GameHUD showNFTs />
            </div>
            <div className="flex-1 min-w-0 flex flex-col items-center">
              <label className="flex justify-center items-center gap-2 mb-6 text-white">
                <input type="checkbox" checked={soundEnabled} onChange={e => setSoundEnabled(e.target.checked)} disabled={isLoading || isWaiting} />
                {say("sound", "Play a sound when an opponent joins")}
              </label>
              <div className="flex flex-wrap items-center justify-center gap-6 lg:gap-8 md:[&_.card]:w-60 xl:[&_.card]:w-[17rem]">
                {renderGameCard("logic", "/images/games/guessing-normal-2.png", "Logic", LOGIC_ENABLED)}
                {renderGameCard("strength", "/images/games/strength-normal-2.png", "Strength", canPlayStrength({ account }))}
                <ChooseGameCard bg_image_path="/images/games/luck-normal-2.png" title="Multiplayer" blurred={true} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
