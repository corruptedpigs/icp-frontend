import { act, fireEvent, render, screen } from '@testing-library/react';
import Player1 from '../app/components/games/logic/Player1';
import PickPhase from '../app/components/games/logic/PickPhase';
import StrengthResult, { outcomeFor, revealLines } from '../app/components/games/logic/StrengthResult';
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

test('pick phase sends the position of the chosen opponent card', async () => {
  const onPick = jest.fn().mockResolvedValue({});
  render(<PickPhase myCards={[{ token_id: '1', burn_power: 3 }]} onPick={onPick} />);
  expect(screen.getByRole('button', { name: 'CONFIRM PICK' })).toBeDisabled();
  fireEvent.click(screen.getByLabelText('Opponent card 3'));
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'CONFIRM PICK' })); });
  expect(onPick).toHaveBeenCalledWith(2);
});

test('phase follows the server state', () => {
  const base = { state: null, result: null, squadLocked: false, pickSent: false };
  expect(derivePhase(base)).toBe('select');
  expect(derivePhase({ ...base, squadLocked: true })).toBe('waitingOpponentSquad');
  expect(derivePhase({ ...base, state: { submitted_moves: ['select_cards'], cards_locked: false } })).toBe('waitingOpponentSquad');
  expect(derivePhase({ ...base, state: { submitted_moves: ['select_cards'], cards_locked: true, my_pick: null } })).toBe('pick');
  expect(derivePhase({ ...base, state: { submitted_moves: ['select_cards'], cards_locked: true, my_pick: 0 } })).toBe('waitingOpponentPick');
  expect(derivePhase({ ...base, result: { draw: true } })).toBe('result');
});

const resolved = {
  draw: false, winner_wallet: '0xAA', loser_wallet: '0xBB', token_id_lost: null, blockchain_status: 'awaiting_stakes',
  reveal: {
    player1: { wallet: '0xAA', picked_index: 2, picked_card: { token_id: '9', burn_power: 5 } },
    player2: { wallet: '0xBB', picked_index: 0, picked_card: { token_id: '4', burn_power: 1 } },
  },
};

test('outcomes and reveal lines are read from my side', () => {
  expect(outcomeFor(resolved, '0xaa')).toBe('win');
  expect(outcomeFor(resolved, '0xbb')).toBe('lose');
  expect(outcomeFor({ draw: true }, '0xaa')).toBe('draw');
  expect(revealLines(resolved, '0xbb')[0]).toBe('You picked: #4 · BP 1');
});

test('undecided card transfer is shown as such; a decided one names the card', () => {
  const { rerender } = render(<StrengthResult result={resolved} account="0xaa" onPlayAgain={() => {}} />);
  expect(screen.getByText('YOU WIN')).toBeInTheDocument();
  expect(screen.getByText('Which card changes hands is not decided yet.')).toBeInTheDocument();
  rerender(<StrengthResult result={{ ...resolved, token_id_lost: '4' }} account="0xaa" onPlayAgain={() => {}} />);
  expect(screen.getByText('Card #4 moves to you.')).toBeInTheDocument();
  rerender(<StrengthResult result={{ draw: true }} account="0xaa" onPlayAgain={() => {}} />);
  expect(screen.getByText('DRAW')).toBeInTheDocument();
});

test('timer uses the server deadline, defaulting to 60s', () => {
  expect(secondsLeft({ move_deadline_at: '2026-01-01T00:00:45Z', server_time: '2026-01-01T00:00:00Z' })).toBe(45);
  expect(secondsLeft(null)).toBe(60);
});
