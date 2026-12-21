"use client";

const same = (a, b) => Boolean(a) && Boolean(b) && String(a).toLowerCase() === String(b).toLowerCase();

/** 'win' | 'lose' | 'draw' for `account` (game_resolved payload). */
export function outcomeFor(result, account) {
  if (!result || result.draw || !result.winner_wallet) return 'draw';
  return same(result.winner_wallet, account) ? 'win' : 'lose';
}

const COPY = {
  win: ['YOU WIN', 'You won more rounds.', 'text-green-300'],
  lose: ['YOU LOSE', 'Your opponent won more rounds.', 'text-red-300'],
  draw: ['DRAW', 'Equal rounds won. No cards change hands.', 'text-yellow-300'],
};

const SINGLE_COPY = {
  win: ['YOU WIN', 'Your picked card had the higher Burn Power.', 'text-green-300'],
  lose: ['YOU LOSE', 'Your opponent\'s picked card had the higher Burn Power.', 'text-red-300'],
  draw: ['DRAW', 'Equal Burn Power. No cards change hands.', 'text-yellow-300'],
};

/** Final banner shown above the board once `game_resolved` arrived. */
export default function StrengthResult({ result, chain, account, finalCount, singleRound = false, note, onPlayAgain }) {
  const outcome = outcomeFor(result, account);
  const [title, text, colour] = singleRound ? SINGLE_COPY[outcome] : COPY[outcome];
  const status = chain?.status ?? result?.blockchain_status;
  const mine = Object.entries(result?.rounds_won ?? {}).find(([w]) => same(w, account))?.[1];
  const theirs = Object.entries(result?.rounds_won ?? {}).find(([w]) => !same(w, account))?.[1];
  return (
    <div id="round-result" role="status" className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-2 text-center sm:text-left">
      <div className="flex flex-col items-center sm:items-start">
        <h2 className={`font-bold text-3xl sm:text-4xl uppercase tracking-widest ${colour}`}>{title}</h2>
        <p className="text-sm text-neutral-200">{text}</p>
        {note && <p className="text-sm font-semibold text-gray-100">{note}</p>}
        {!singleRound && mine !== undefined && theirs !== undefined && (
          <p className="text-xs text-gray-300">Rounds won: you {mine} – {theirs} opponent</p>
        )}
        {finalCount !== undefined && <p className="text-xs text-gray-300">You finish with {finalCount} card{finalCount === 1 ? '' : 's'}.</p>}
        {outcome !== 'draw' && status && <p className="text-[10px] text-gray-400">On-chain status: {status}</p>}
      </div>
      <button type="button" className="btn btn-outline btn-warning" onClick={onPlayAgain}>BACK TO GAMES</button>
    </div>
  );
}
