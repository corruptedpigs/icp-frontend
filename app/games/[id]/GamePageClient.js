"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import NavbarWithConnectWallet from "../../../ui/components/homepage/navbar_with_connect_wallet";
import StrengthGame from "../../components/games/logic/StrengthGame";
import { useWalletNFTs } from "../../hooks/useWalletNFTs";
import { useWallet } from "../../context/WalletContext";
import GameHUD from "../../components/GameHUD";
import { useSimulation } from "../../context/SimulationContext";
import { useGameSession } from "../../context/GameSessionContext";

const MIN_NFTS_REQUIRED = 3;
const ACQUIRE_NFTS_URL = "/mint";

function NotEnoughNFTs({ count }) {
  return (
    <div className="flex flex-1 pt-24 h-screen justify-around items-center">
      <div className="flex flex-col items-center gap-4 text-center">
        <p className="text-lg font-semibold">
          {count === 0
            ? "You don't have any NFTs in your wallet."
            : `You only have ${count} NFT${count === 1 ? '' : 's'} — you need at least ${MIN_NFTS_REQUIRED} to play.`}
        </p>
        <a href={ACQUIRE_NFTS_URL} className="btn btn-primary">
          Acquire NFTs
        </a>
      </div>
    </div>
  );
}

export default function GamePageClient() {
  const router = useRouter();
  const { account } = useWallet();
  const { simulation } = useSimulation();
  const { opponentReady } = useGameSession();
  const { nfts, nftImages, isLoading } = useWalletNFTs();

  // A game is only reachable through a join from /games (which sets the session). Opening
  // this URL directly (typed, refreshed, bookmarked) has no session: send the player back.
  useEffect(() => {
    if (!opponentReady) router.replace("/games");
  }, [opponentReady, router]);

  if (!opponentReady) {
    return (
      <main className="flex h-screen items-center justify-center bg-black text-white">
        <span className="loading loading-spinner loading-lg"></span>
      </main>
    );
  }

  // Real mode keeps the legacy always-true behaviour; simulation enforces the minimum.
  const hasEnoughNFTs = simulation ? nftImages.length >= MIN_NFTS_REQUIRED : true;

  return (
    <main
      id="game-page"
      style={{ backgroundImage: 'url(/background-2.jpeg)', backgroundSize: "cover", backgroundPosition: 'center bottom' }}
    >
      <NavbarWithConnectWallet show_logo={true} />

      {/* Page body: HUD above the game on mobile, side by side from lg */}
      <div id="game-body" className="flex flex-col lg:flex-row min-h-screen lg:h-screen pt-16 lg:overflow-hidden">

        {/* HUD sidebar — sits in normal flow, no overlap */}
        <div id="game-hud-sidebar" className="flex-none pt-4 lg:pt-8 px-4 lg:pr-0">
          <GameHUD />
        </div>

        {/* Game content */}
        <div id="game-content" className="flex flex-1 flex-col bg-black/40 text-white lg:overflow-y-auto px-3 sm:px-6">

          {/* Player 1 — full-width centered selection phase */}
          {isLoading ? (
            <div className="flex flex-1 h-full justify-around items-center">
              <span className="loading loading-spinner loading-lg"></span>
            </div>
          ) : !account || !hasEnoughNFTs ? (
            <NotEnoughNFTs count={account ? nftImages.length : 0} />
          ) : (
            <StrengthGame nfts={nfts} images={nftImages} opponentReady={opponentReady} />
          )}

        </div>
      </div>
    </main>
  );
}
