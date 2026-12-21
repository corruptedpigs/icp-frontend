"use client";

import { useState } from 'react';
import { buildBoard, canPick } from './boardModel';
import { cardImageUrl } from '../../../utils/cardImages';
import styles from '../../../../styles/Game.module.css';

const CARD = 'relative w-20 h-28 sm:w-28 sm:h-40 rounded-xl overflow-hidden bg-black border-2 flex items-center justify-center';

function Face({ card, nfts }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={cardImageUrl(card.token_id, nfts)} alt={`Card ${card.token_id}`} className="w-full h-full object-contain" />
      <span className="absolute bottom-1 left-1 right-1 text-center text-xs font-bold text-yellow-300 bg-black/60 rounded">
        #{card.token_id} · BP {card.burn_power}
      </span>
    </>
  );
}

/** Opponent's face-down slot: pick target, then flips face up once compared. */
function OpponentSlot({ slot, nfts, selected, disabled, onSelect }) {
  if (slot.status === 'revealed') {
    const won = slot.outcome === 'won';
    return (
      <div id={`opponent-card-${slot.index}`} data-state={won ? 'won' : 'revealed'}
        className={`${CARD} ${styles.cardFlip} ${won ? `border-green-400 ${styles.cardWon}` : 'border-gray-600 opacity-70'}`}>
        <Face card={slot.card} nfts={nfts} />
        {won && <span className="absolute top-1 right-1 badge badge-success">WON</span>}
      </div>
    );
  }
  const pending = slot.status === 'pending';
  return (
    <button type="button" id={`opponent-card-${slot.index}`} aria-label={`Opponent card ${slot.index + 1}`}
      aria-pressed={selected || pending} disabled={disabled || slot.status !== 'hidden'} onClick={() => onSelect(slot.index)}
      className={`${CARD} text-5xl font-bold transition-all ${
        selected || pending ? 'border-pink-500 ring-4 ring-pink-500 -translate-y-2' : 'border-gray-700 hover:border-pink-500/50'} disabled:cursor-not-allowed`}>
      ?
    </button>
  );
}

function MyCard({ card, nfts, ping }) {
  const lost = card.status === 'lost';
  const won = card.status === 'won';
  return (
    <li data-state={card.status}
      className={`${CARD} ${ping ? styles.cardPing : ''} ${lost ? `border-red-500 ${styles.cardLost}` : won ? `border-green-400 ${styles.cardWon} ${styles.cardEnter}` : 'border-pink-500/50'}`}>
      <Face card={card} nfts={nfts} />
      {won && <span className="absolute top-1 right-1 badge badge-success">WON</span>}
      {lost && <span className="absolute top-1 right-1 badge badge-error">LOST</span>}
    </li>
  );
}

// Round prefix only when the game has several rounds.
const ROUND_TEXT = {
  won: (r, p) => `${p}You won and claimed card #${r.claimed_token_id}.`,
  lost: (r, p) => `${p}You lost card #${r.claimed_token_id}.`,
  draw: (r, p) => `${p}Equal Burn Power — no card changes hands.`,
  forfeit: (r, p) => `${p}Forfeited — no card changes hands.`,
};

/**
 * The 3-round board: opponent's face-down cards on top, your cards (kept, lost,
 * won) below. Won cards are highlighted; lost cards fade out.
 */
export { ROUND_TEXT };
export default function StrengthBoard({ state, result, pendingPick, account, nfts, finished, onPick, banner }) {
  const board = buildBoard(state, account, pendingPick, result);
  const [choice, setChoice] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const waiting = pendingPick !== null && pendingPick !== undefined;
  const canChoose = !finished && !waiting && !submitting;
  // With a single card left (round 3) the choice is forced: preselect it so the player only confirms.
  const hidden = board.opponentSlots.filter((slot) => slot.status === 'hidden');
  const selection = choice ?? (hidden.length === 1 ? hidden[0].index : null);

  const submit = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await onPick(selection);
      setChoice(null);
    } catch (e) {
      setError(e?.message || 'Could not send your pick.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="strength-board" className="flex flex-col items-center gap-3 sm:gap-4 pt-2 pb-4">
      {banner}
      <div className="text-center">
        <h2 className={`font-bold uppercase tracking-widest text-pink-400 ${finished ? 'text-sm text-pink-300/80' : 'text-2xl'}`}>
          {finished ? 'FINAL BOARD' : 'PICK A CARD'}
        </h2>
        {!finished && (
          <p className="text-xs uppercase tracking-widest text-neutral-300">
            {waiting ? 'Pick sent. Waiting for your opponent…' : 'Pick one of your opponent’s face-down cards'}
          </p>
        )}
      </div>

      <ol aria-label="Opponent cards" className="flex flex-wrap justify-center gap-3 sm:gap-6">
        {board.opponentSlots.map((slot) => (
          <li key={slot.index}>
            <OpponentSlot slot={slot} nfts={nfts} selected={selection === slot.index} disabled={!canChoose} onSelect={setChoice} />
          </li>
        ))}
      </ol>

      {!finished && (
        <button id="pick-submit-btn" type="button" onClick={submit} disabled={!canChoose || selection === null || !canPick(board, selection)}
          className="btn btn-warning text-xl font-bold uppercase tracking-widest px-10 h-14 disabled:opacity-40">
          {submitting ? 'SENDING…' : 'CONFIRM PICK'}
        </button>
      )}
      {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
      {board.lastRound && (
        // Visually replaced by the highlighted card and the result banner; kept for screen readers.
        <p id="last-round" role="status" className="sr-only">
          {ROUND_TEXT[board.lastRound.outcome](board.lastRound, board.roundsTotal > 1 ? `Round ${board.lastRound.round}: ` : '')}
        </p>
      )}

      <div className="flex flex-col items-center gap-2">
        <span className="text-xs uppercase tracking-widest text-gray-400">Your cards ({board.finalCount})</span>
        <ul aria-label="Your cards" className="flex flex-wrap justify-center gap-3 sm:gap-4">
          {[...board.myCards, ...board.wonCards].map((c) => <MyCard key={`${c.status}-${c.token_id}`} card={c} nfts={nfts}
            ping={board.lastRound?.claimed_token_id !== undefined && String(board.lastRound.claimed_token_id) === String(c.token_id) && c.status !== 'kept'} />)}
        </ul>
      </div>
    </div>
  );
}
