import { fireEvent, render, screen } from '@testing-library/react';
import Player1 from '../app/components/games/logic/Player1';

jest.mock('next/image', () => function MockImage({ fill, ...props }) {
  return <img {...props} />;
});

const nfts = [1, 2, 3, 4].map((n) => ({ id: `t${n}`, image: `/pig${n}.png`, burnPower: n, name: `Pig ${n}` }));

const lockButton = () => screen.getByRole('button', { name: /LOCK IN SELECTION|SELECTION LOCKED/ });
const card = (index) => document.getElementById(`nft-card-${index}`);

function pickThree() {
  fireEvent.click(card(0));
  fireEvent.click(card(1));
  fireEvent.click(card(2));
}

test('the lock button stays disabled until an opponent is ready and 3 cards are picked', () => {
  const { rerender } = render(<Player1 nfts={nfts} images={[]} opponentReady={false} />);
  pickThree();
  expect(lockButton()).toBeDisabled();
  expect(screen.getByText(/Waiting for an opponent/)).toBeInTheDocument();

  rerender(<Player1 nfts={nfts} images={[]} opponentReady />);
  expect(lockButton()).toBeEnabled();
});

test('two picked cards keep the lock button disabled even with an opponent', () => {
  render(<Player1 nfts={nfts} images={[]} opponentReady />);
  fireEvent.click(card(0));
  fireEvent.click(card(1));
  expect(lockButton()).toBeDisabled();
});

test('clicking lock in shows the locked state and freezes the selection', () => {
  render(<Player1 nfts={nfts} images={[]} opponentReady />);
  pickThree();
  fireEvent.click(lockButton());

  expect(screen.getByText('SELECTION LOCKED')).toBeInTheDocument();
  expect(screen.getByText('Your squad is locked in.')).toBeInTheDocument();
  expect(lockButton()).toBeDisabled();
  expect(screen.queryByText(/Waiting for an opponent/)).not.toBeInTheDocument();

  // Cards cannot be changed once locked: the 3 picked cards stay selected.
  fireEvent.click(card(0));
  fireEvent.click(card(3));
  expect(card(0)).toHaveClass('nft-card--selected');
  expect(card(3)).not.toHaveClass('nft-card--selected');
});
