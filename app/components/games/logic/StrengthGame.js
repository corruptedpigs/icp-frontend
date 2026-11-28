"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import GameTimer from '../../game_timer';
import Player1 from './Player1';
import PickPhase from './PickPhase';
import StrengthResult, { outcomeFor } from './StrengthResult';
import { useStrengthRound } from '../../../hooks/useStrengthRound';
import { useGameSession } from '../../../context/GameSessionContext';
import { useWallet } from '../../../context/WalletContext';

const DEFAULT_SECONDS = 60;

/** Seconds left until the server's move deadline (server_time cancels out client clock skew). */
export function secondsLeft(server) {
  const deadline = Date.parse(server?.move_deadline_at);
  const now = Date.parse(server?.server_time);
  if (!Number.isFinite(deadline) || !Number.isFinite(now)) return DEFAULT_SECONDS;
  return Math.max(1, Math.round((deadline - now) / 1000));
}

function Waiting({ children }) {
  return (
    <div role="status" className="flex flex-1 flex-col items-center justify-center gap-4 pt-16 text-neutral-200">
      <span className="loading loading-spinner loading-lg" />
      <p className="uppercase tracking-widest">{children}</p>
    </div>
  );
}

/** Drives selection → pick → result for the current Strength session. */
export default function StrengthGame({ nfts, images, opponentReady }) {
  const router = useRouter();
  const { account } = useWallet();
  const { gameSession, recordResult } = useGameSession();
  const { phase, server, state, result, chain, expired, lockSquad, pickCard, error } =
    useStrengthRound({ sessionId: gameSession?.sessionId, token: gameSession?.token });

  useEffect(() => {
    if (result) recordResult?.(gameSession?.sessionId, outcomeFor(result, account));
  }, [result, account, gameSession?.sessionId, recordResult]);

  let body;
  if (phase === 'result') {
    body = <StrengthResult result={result} chain={chain} account={account} onPlayAgain={() => router.push('/games')} />;
  } else if (expired) {
    body = <Waiting>The game ended — your opponent left or time ran out.</Waiting>;
  } else if (phase === 'select' || !gameSession) {
    body = <Player1 nfts={nfts} images={images} opponentReady={opponentReady} onLock={gameSession ? lockSquad : undefined} />;
  } else if (phase === 'waitingOpponentSquad') {
    body = <Waiting>Cards locked. Waiting for your opponent…</Waiting>;
  } else if (phase === 'pick') {
    body = <PickPhase myCards={state?.my_cards} onPick={pickCard} />;
  } else {
    body = <Waiting>Pick sent. Waiting for your opponent…</Waiting>;
  }

  const showTimer = opponentReady && phase !== 'result' && !expired;
  return (
    <>
      <div className="flex justify-end pt-2 pr-2">
        {showTimer && <GameTimer key={server?.move_deadline_at ?? 'default'} seconds={secondsLeft(server)} />}
      </div>
      {body}
      {error && <p role="alert" className="text-center text-red-300">{error.message}</p>}
    </>
  );
}
