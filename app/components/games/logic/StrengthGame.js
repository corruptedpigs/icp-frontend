"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import GameTimer from '../../game_timer';
import Player1 from './Player1';
import StrengthBoard, { ROUND_TEXT } from './StrengthBoard';
import { buildBoard } from './boardModel';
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

/** Drives selection → 3 rounds of picks → result for the current Strength session. */
export default function StrengthGame({ nfts, images, opponentReady }) {
  const router = useRouter();
  const { account } = useWallet();
  const { gameSession, recordResult, setCardDelta } = useGameSession();
  const { phase, server, state, result, chain, pendingPick, expired, lockSquad, pickCard, error } =
    useStrengthRound({ sessionId: gameSession?.sessionId, token: gameSession?.token });

  useEffect(() => {
    if (result) recordResult?.(gameSession?.sessionId, outcomeFor(result, account));
  }, [result, account, gameSession?.sessionId, recordResult]);

  // Live wallet count: +1 per card won, −1 per card lost. Dropped on leaving the
  // game, when the wallet is read afresh (settlement may or may not have landed).
  const { wonCards, myCards } = buildBoard(state, account, null, result);
  const delta = wonCards.length - myCards.filter((c) => c.status === 'lost').length;
  useEffect(() => { setCardDelta?.(delta); }, [delta, setCardDelta]);
  useEffect(() => () => setCardDelta?.(0), [setCardDelta]);

  const back = () => router.push('/games');
  let body;
  if (phase === 'result') {
    body = <StrengthResult result={result} chain={chain} account={account} onPlayAgain={back} />;
  } else if (expired) {
    body = (
      <>
        <Waiting>The game ended — your opponent left or time ran out.</Waiting>
        <div className="flex justify-center pb-8"><button type="button" className="btn btn-outline btn-warning" onClick={back}>BACK TO GAMES</button></div>
      </>
    );
  } else if (phase === 'select' || !gameSession) {
    body = <Player1 nfts={nfts} images={images} opponentReady={opponentReady} onLock={gameSession ? lockSquad : undefined} />;
  } else if (phase === 'waitingOpponentSquad') {
    body = <Waiting>Cards locked. Waiting for your opponent…</Waiting>;
  } else {
    const board = buildBoard(state, account, null, result);
    const last = board.lastRound;
    const note = last && ROUND_TEXT[last.outcome]?.(last, board.roundsTotal > 1 ? `Round ${last.round}: ` : '');
    const banner = result && (
      <StrengthResult result={result} chain={chain} account={account} onPlayAgain={back}
        finalCount={board.finalCount} note={note} singleRound={(state?.rounds_total ?? 1) === 1} />
    );
    body = <StrengthBoard state={state} result={result} pendingPick={pendingPick} account={account} nfts={nfts}
      finished={Boolean(result)} onPick={pickCard} banner={banner} />;
  }

  const showTimer = opponentReady && !result && !expired;
  return (
    <>
      {showTimer && (
        <div className="flex justify-end pt-2 pr-2">
          <GameTimer key={server?.move_deadline_at ?? 'default'} seconds={secondsLeft(server)} />
        </div>
      )}
      {body}
      {error && (
        <div role="alert" className="flex flex-col items-center gap-3 py-4 text-center">
          <p className="text-red-300">{error.message}</p>
          {!result && <button type="button" className="btn btn-outline btn-warning" onClick={back}>BACK TO GAMES</button>}
        </div>
      )}
    </>
  );
}
