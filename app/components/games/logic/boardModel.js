// Pure model of a Strength game board, built from the API's `state`
// (docs/GAME_API.md). The UI only renders this.
const same = (a, b) => Boolean(a) && Boolean(b) && String(a).toLowerCase() === String(b).toLowerCase();

/**
 * Per round: who won, which card changed hands, and what that means for me.
 *  - `won`:  I claimed the opponent's card I picked.
 *  - `lost`: the opponent claimed my card they picked.
 */
export function buildBoard(state, account, pendingPick = null) {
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
    round: Math.min(state?.round ?? 1, state?.rounds_total ?? 3),
    roundsTotal: state?.rounds_total ?? 3,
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
