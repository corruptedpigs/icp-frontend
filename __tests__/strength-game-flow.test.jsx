import { act, fireEvent, render, screen } from '@testing-library/react';
import Player1 from '../app/components/games/logic/Player1';
import StrengthBoard from '../app/components/games/logic/StrengthBoard';
import StrengthResult, { outcomeFor } from '../app/components/games/logic/StrengthResult';
import { buildBoard, canPick } from '../app/components/games/logic/boardModel';
import { derivePhase } from '../app/hooks/useStrengthRound';
import { secondsLeft } from '../app/components/games/logic/StrengthGame';

jest.mock('next/image', () => function MockImage({ fill, ...props }) { return <img {...props} />; });
jest.mock('next/navigation', () => ({ useRouter: () => ({ push: jest.fn() }) }));

const nfts = [1, 2, 3, 4].map((n) => ({ id: `t${n}`, tokenId: n * 10, image: `/p${n}.png`, burnPower: n, name: `Pig ${n}` }));
const card = (i) => document.getElementById(`nft-card-${i}`);

test('lock-in submits the 3 picked cards in click order', async () => {
  const onLock = jest.fn().mockResolvedValue({});
  render(<Player1 nfts={nfts} images={[]} opponentReady onLock={onLock} />);
  [2, 0, 1].forEach((i) => fireEvent.click(card(i)));
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'LOCK IN SELECTION' })); });
  expect(onLock.mock.calls[0][0].map((c) => c.tokenId)).toEqual([30, 10, 20]);
  expect(screen.getByText('SELECTION LOCKED')).toBeInTheDocument();
});

test('a rejected lock-in shows the error and stays unlocked', async () => {
  const onLock = jest.fn().mockRejectedValue(new Error('Your move was rejected.'));
  render(<Player1 nfts={nfts} images={[]} opponentReady onLock={onLock} />);
  [0, 1, 2].forEach((i) => fireEvent.click(card(i)));
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'LOCK IN SELECTION' })); });
  expect(screen.getByRole('alert')).toHaveTextContent('Your move was rejected.');
  expect(screen.queryByText('SELECTION LOCKED')).not.toBeInTheDocument();
});

test('phase follows the server state', () => {
  const base = { state: null, result: null, squadLocked: false };
  expect(derivePhase(base)).toBe('select');
  expect(derivePhase({ ...base, squadLocked: true })).toBe('waitingOpponentSquad');
  expect(derivePhase({ ...base, state: { submitted_moves: ['select_cards'], cards_locked: false } })).toBe('waitingOpponentSquad');
  expect(derivePhase({ ...base, state: { cards_locked: true } })).toBe('board');
  expect(derivePhase({ ...base, state: { cards_locked: true }, result: { draw: true } })).toBe('board');
  expect(derivePhase({ ...base, result: { draw: true } })).toBe('result');
});

const ME = '0xAA';
const mine = [{ token_id: '1', burn_power: 3 }, { token_id: '2', burn_power: 4 }, { token_id: '3', burn_power: 5 }];
// Round 1: I picked slot 2 and won the opponent's #9. Round 2: I picked slot 0, lost my #2 (they picked it).
const midGame = {
  cards_locked: true, round: 3, rounds_total: 3, my_cards: mine, my_pick: null, picked_indexes: [2, 0],
  rounds: [
    { round: 1, draw: false, forfeited: false, winner_wallet: '0xaa', my_picked_card: { token_id: '9', burn_power: 8 },
      their_picked_card: { token_id: '1', burn_power: 3 }, claimed_token_id: '9' },
    { round: 2, draw: false, forfeited: false, winner_wallet: '0xbb', my_picked_card: { token_id: '7', burn_power: 1 },
      their_picked_card: { token_id: '2', burn_power: 4 }, claimed_token_id: '2' },
  ],
};

test('board: won card is added and highlighted, lost card fades, earlier picks cannot be repicked', () => {
  const board = buildBoard(midGame, ME);
  expect(board.wins).toBe(1);
  expect(board.losses).toBe(1);
  expect(board.wonCards.map((c) => c.token_id)).toEqual(['9']);
  expect(board.myCards.map((c) => c.status)).toEqual(['picked', 'lost', 'kept']);
  expect(board.finalCount).toBe(3); // 3 − 1 lost + 1 won
  expect(board.opponentSlots.map((s) => s.status)).toEqual(['revealed', 'hidden', 'revealed']);
  expect(canPick(board, 1)).toBe(true);
  expect(canPick(board, 0)).toBe(false);
});

test('board renders won / lost states and sends the picked position', async () => {
  const onPick = jest.fn().mockResolvedValue({});
  render(<StrengthBoard state={midGame} pendingPick={null} account={ME} nfts={[]} onPick={onPick} />);
  expect(screen.getByText('PICK A CARD')).toBeInTheDocument();
  expect(screen.queryByText(/ROUND \d OF/)).not.toBeInTheDocument();
  expect(screen.queryByText(/Rounds won/)).not.toBeInTheDocument();
  expect(document.querySelectorAll('[data-state="won"]')).toHaveLength(2); // revealed slot + card in my row
  expect(document.querySelectorAll('[data-state="lost"]')).toHaveLength(1);
  expect(screen.getByText('Your cards (3)')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Opponent card 1' })).not.toBeInTheDocument(); // already revealed
  fireEvent.click(screen.getByRole('button', { name: 'Opponent card 2' }));
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'CONFIRM PICK' })); });
  expect(onPick).toHaveBeenCalledWith(1);
});

test('the last remaining card is preselected, so the player only confirms', async () => {
  const onPick = jest.fn().mockResolvedValue({});
  render(<StrengthBoard state={midGame} pendingPick={null} account={ME} nfts={[]} onPick={onPick} />);
  expect(screen.getByRole('button', { name: 'Opponent card 2' })).toHaveAttribute('aria-pressed', 'true');
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'CONFIRM PICK' })); });
  expect(onPick).toHaveBeenCalledWith(1);
});

test('with several cards left nothing is preselected', () => {
  const early = { ...midGame, round: 2, picked_indexes: [2], rounds: [midGame.rounds[0]] };
  render(<StrengthBoard state={early} pendingPick={null} account={ME} nfts={[]} onPick={jest.fn()} />);
  expect(screen.getByRole('button', { name: 'CONFIRM PICK' })).toBeDisabled();
});

test('after a pick is sent the board waits and disables picking', () => {
  render(<StrengthBoard state={{ ...midGame, round: 3 }} pendingPick={1} account={ME} nfts={[]} onPick={jest.fn()} />);
  expect(screen.getByText(/Waiting for your opponent/)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'CONFIRM PICK' })).toBeDisabled();
});

test('draw and forfeit rounds claim nothing', () => {
  const state = { ...midGame, picked_indexes: [1], rounds: [
    { round: 1, draw: true, forfeited: false, winner_wallet: null, my_picked_card: { token_id: '5', burn_power: 4 },
      their_picked_card: { token_id: '2', burn_power: 4 }, claimed_token_id: null },
    { round: 2, draw: false, forfeited: true, winner_wallet: '0xbb', my_picked_card: null, their_picked_card: null, claimed_token_id: null },
  ] };
  const board = buildBoard(state, ME);
  expect(board.wonCards).toEqual([]);
  expect(board.finalCount).toBe(3);
  expect(board.lastRound.outcome).toBe('forfeit');
});

test('final banner: outcome, rounds won and card count', () => {
  const result = { draw: false, winner_wallet: '0xAA', rounds_won: { '0xAA': 2, '0xBB': 1 }, blockchain_status: 'awaiting_stakes' };
  expect(outcomeFor(result, '0xaa')).toBe('win');
  expect(outcomeFor(result, '0xbb')).toBe('lose');
  expect(outcomeFor({ draw: true }, '0xaa')).toBe('draw');
  render(<StrengthResult result={result} account="0xaa" finalCount={4} onPlayAgain={() => {}} />);
  expect(screen.getByText('YOU WIN')).toBeInTheDocument();
  expect(screen.getByText('Rounds won: you 2 – 1 opponent')).toBeInTheDocument();
  expect(screen.getByText('You finish with 4 cards.')).toBeInTheDocument();
});

test('timer uses the per-round server deadline, defaulting to 60s', () => {
  expect(secondsLeft({ move_deadline_at: '2026-01-01T00:00:45Z', server_time: '2026-01-01T00:00:00Z' })).toBe(45);
  expect(secondsLeft(null)).toBe(60);
});

test('single-round API: the result alone reveals the card, claims it and updates the count', () => {
  const state = { cards_locked: true, my_cards: mine, my_pick: 2, submitted_moves: ['select_cards', 'guess_card'] };
  const result = { draw: false, winner_wallet: '0xaa', loser_wallet: '0xbb', token_id_lost: null,
    reveal: {
      player1: { wallet: '0xAA', picked_index: 2, picked_card: { token_id: '9', burn_power: 8 } },
      player2: { wallet: '0xBB', picked_index: 0, picked_card: { token_id: '1', burn_power: 3 } },
    } };
  const board = buildBoard(state, ME, null, result);
  expect(board.opponentSlots[2]).toMatchObject({ status: 'revealed', outcome: 'won' });
  expect(board.wonCards.map((c) => c.token_id)).toEqual(['9']);
  expect(board.finalCount).toBe(4);
  // As the loser: my card #9, the one the winner picked, is claimed.
  const loserState = { ...state, my_cards: [{ token_id: '9', burn_power: 8 }, { token_id: '5', burn_power: 1 }, { token_id: '6', burn_power: 2 }] };
  const lost = buildBoard(loserState, '0xbb', null, result);
  expect(lost.myCards.map((c) => c.status)).toEqual(['lost', 'picked', 'kept'].slice(0, 1).concat(['kept', 'kept']));
  expect(lost.finalCount).toBe(2);
  // A draw claims nothing.
  expect(buildBoard(state, ME, null, { ...result, draw: true, winner_wallet: null }).wonCards).toEqual([]);

  render(<StrengthBoard state={state} result={result} account={ME} nfts={[]} finished onPick={jest.fn()} />);
  expect(screen.getByText('FINAL BOARD')).toBeInTheDocument();
  expect(document.querySelectorAll('[data-state="won"]')).toHaveLength(2);
  expect(screen.getByText('You won and claimed card #9.')).toBeInTheDocument();
});
