"use client";

import { useState } from 'react';

/**
 * Pick one of the opponent's 3 face-down cards (by position). `myCards` are the
 * player's own cards in their layout, shown face up for reference.
 */
export default function PickPhase({ myCards, onPick }) {
  const [index, setIndex] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const submit = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await onPick(index);
    } catch (e) {
      setError(e?.message || 'Could not send your pick.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="pick-phase" className="flex flex-col items-center gap-6 pt-8 pb-8">
      <h2 className="font-bold text-4xl uppercase tracking-widest text-pink-400">PICK A CARD</h2>
      <p className="text-sm uppercase tracking-widest text-neutral-200">
        Choose one of your opponent&apos;s face-down cards. The highest Burn Power wins.
      </p>
      <ol className="flex gap-8">
        {[0, 1, 2].map((i) => (
          <li key={i}>
            <button
              type="button"
              id={`opponent-card-${i}`}
              aria-label={`Opponent card ${i + 1}`}
              aria-pressed={index === i}
              disabled={submitting}
              onClick={() => setIndex(i)}
              className={`w-40 h-60 rounded-xl border-2 bg-black flex items-center justify-center text-5xl font-bold transition-all ${
                index === i ? 'border-pink-500 ring-4 ring-pink-500 -translate-y-3' : 'border-gray-700 hover:border-pink-500/50'}`}
            >
              ?
            </button>
          </li>
        ))}
      </ol>
      {myCards?.length > 0 && (
        <div className="flex flex-col items-center gap-2">
          <span className="text-xs uppercase tracking-widest text-gray-400">Your cards</span>
          <ul className="flex gap-3">
            {myCards.map((c) => (
              <li key={c.token_id} className="text-sm text-gray-300 bg-black/50 border border-white/10 rounded px-3 py-1">
                #{c.token_id} · BP {c.burn_power}
              </li>
            ))}
          </ul>
        </div>
      )}
      <button id="pick-submit-btn" type="button" onClick={submit} disabled={index === null || submitting}
        className="btn btn-warning text-xl font-bold uppercase tracking-widest px-10 h-14 disabled:opacity-40">
        {submitting ? 'SENDING…' : 'CONFIRM PICK'}
      </button>
      {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
    </div>
  );
}
