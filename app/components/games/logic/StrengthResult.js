"use client";

const same = (a, b) => a && b && String(a).toLowerCase() === String(b).toLowerCase();

/** 'win' | 'lose' | 'draw' for `account` (game_resolved payload). */
export function outcomeFor(result, account) {
  if (!result || result.draw || !result.winner_wallet) return 'draw';
  return same(result.winner_wallet, account) ? 'win' : 'lose';
}

const COPY = {
  win: ['YOU WIN', 'Your picked card had the higher Burn Power.', 'text-green-300'],
  lose: ['YOU LOSE', 'Your opponent\'s picked card had the higher Burn Power.', 'text-red-300'],
  draw: ['DRAW', 'Equal Burn Power. No cards change hands.', 'text-yellow-300'],
};

const cardLine = (label, card) => card ? `${label}: #${card.token_id} · BP ${card.burn_power}` : null;

/**
 * `reveal.playerN.picked_card` is the OPPONENT's card that playerN picked, so
 * the card I picked sits under my own role and the card picked from me under theirs.
 * Player 1 (the player who waited in matchmaking) is listed first.
 */
export function revealLines(result, account) {
  const { player1, player2 } = result?.reveal ?? {};
  const mine = same(player1?.wallet, account) ? player1 : same(player2?.wallet, account) ? player2 : null;
  const theirs = mine === player1 ? player2 : player1;
  return [cardLine('You picked', mine?.picked_card), cardLine('Opponent picked (from your cards)', theirs?.picked_card)].filter(Boolean);
}

export default function StrengthResult({ result, chain, account, onPlayAgain }) {
  const outcome = outcomeFor(result, account);
  const [title, text, colour] = COPY[outcome];
  const status = chain?.status ?? result?.blockchain_status;
  const lost = result?.token_id_lost;
  return (
    <div id="round-result" role="status" className="flex flex-col items-center gap-4 pt-12 text-center">
      <h2 className={`font-bold text-5xl uppercase tracking-widest ${colour}`}>{title}</h2>
      <p className="text-neutral-200">{text}</p>
      {revealLines(result, account).map((line) => <p key={line} className="text-sm text-gray-300">{line}</p>)}
      {outcome !== 'draw' && (
        <p id="card-transfer" className="text-sm text-gray-300">
          {lost === null || lost === undefined
            ? 'Which card changes hands is not decided yet.'
            : `Card #${lost} moves to ${outcome === 'win' ? 'you' : 'your opponent'}.`}
        </p>
      )}
      {outcome !== 'draw' && status && <p className="text-xs text-gray-400">On-chain status: {status}</p>}
      <button type="button" className="btn btn-warning" onClick={onPlayAgain}>BACK TO GAMES</button>
    </div>
  );
}
