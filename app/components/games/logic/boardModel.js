// Pure model of a Strength game board, built from the API's `state`
// (docs/GAME_API.md). The UI only renders this.
const same = (a, b) => Boolean(a) && Boolean(b) && String(a).toLowerCase() === String(b).toLowerCase();

/**
 * The single-round API has no `state.rounds`: the one round is in `result`
 * (`reveal.playerN.picked_card` is the OPPONENT's card that playerN picked).
 * Turn it into the per-round shape below. The winner claims the card they
 * picked; `token_id_lost` (null until the stake rule exists) wins when set.
 */
export function withResultRound(state, result, account) {
  if (!state || state.rounds?.length || !result?.reveal?.player1?.picked_card) return state;
  const { player1, player2 } = result.reveal;
  const mine = same(player1.wallet, account) ? player1 : same(player2?.wallet, account) ? player2 : null;
  const theirs = mine === player1 ? player2 : player1;
  if (!mine) return state;
  const winner = result.winner_wallet ?? null;
  const winnerPick = winner ? (same(winner, account) ? mine : theirs)?.picked_card : null;
  return {
    ...state,
    round: 1,
    rounds_total: 1,
    picked_indexes: [mine.picked_index],
    rounds: [{
      round: 1, draw: !winner, forfeited: false, winner_wallet: winner,
      my_picked_card: mine.picked_card, their_picked_card: theirs?.picked_card ?? null,
      claimed_token_id: winner ? String(result.token_id_lost ?? winnerPick?.token_id) : null,
    }],
  };
}

/**
 * Per round: who won, which card changed hands, and what that means for me.
 *  - `won`:  I claimed the opponent's card I picked.
 *  - `lost`: the opponent claimed my card they picked.
 */
export function buildBoard(rawState, account, pendingPick = null, result = null) {
  const state = withResultRound(rawState, result, account);
  const rounds = state?.rounds ?? [];
  const picks = state?.picked_indexes ?? [];
  const myCards = state?.my_cards ?? [];

  const outcomes = rounds.map((r) => {
    let outcome = 'draw';
    if (r.forfeited) outcome = 'forfeit';
    else if (r.winner_wallet) outcome = same(r.winner_wallet, account) ? 'won' : 'lost';
    return { ...r, outcome };
  });

  // The n-th pick of mine is my round-n pick; forfeited rounds have no pick.
  const opponentSlots = [0, 1, 2].map((index) => {
    const i = picks.indexOf(index);
    const round = i >= 0 ? outcomes.find((r) => r.round === i + 1) : null;
    if (round?.my_picked_card) return { index, status: 'revealed', card: round.my_picked_card, outcome: round.outcome, round: round.round };
    if (index === pendingPick) return { index, status: 'pending' };
    if (i >= 0) return { index, status: 'picked' };
    return { index, status: 'hidden' };
  });

  const lostIds = new Set(outcomes.filter((r) => r.outcome === 'lost' && r.claimed_token_id).map((r) => String(r.claimed_token_id)));
  const pickedFromMe = new Set(outcomes.map((r) => r.their_picked_card?.token_id).filter(Boolean).map(String));
  const mine = myCards.map((c) => ({
    ...c,
    status: lostIds.has(String(c.token_id)) ? 'lost' : pickedFromMe.has(String(c.token_id)) ? 'picked' : 'kept',
  }));
  const won = outcomes
    .filter((r) => r.outcome === 'won' && r.my_picked_card)
    .map((r) => ({ ...r.my_picked_card, round: r.round, status: 'won' }));

  return {
    round: Math.min(state?.round ?? 1, state?.rounds_total ?? 1),
    roundsTotal: state?.rounds_total ?? 1,
    opponentSlots,
    myCards: mine,
    wonCards: won,
    wins: outcomes.filter((r) => r.outcome === 'won').length,
    losses: outcomes.filter((r) => r.outcome === 'lost').length,
    lastRound: outcomes[outcomes.length - 1] ?? null,
    finalCount: mine.filter((c) => c.status !== 'lost').length + won.length,
  };
}

/** Pickable = not yet picked in an earlier round, nor pending this round. */
export function canPick(board, index) {
  return board.opponentSlots[index]?.status === 'hidden';
}
