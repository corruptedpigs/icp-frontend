import { fireEvent, render, screen, act } from '@testing-library/react';
import GamesPageClient from '../app/games/GamesPageClient';

jest.mock('next/navigation', () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock('../app/context/WalletContext', () => ({
  useWallet: () => ({ account: '0xTestAccount', isConnecting: false }),
}));
let mockBusy = false;
const mockJoinGame = jest.fn(() => new Promise(() => {})); // never resolves: stays "joining"
jest.mock('../app/hooks/useJoinGame', () => ({
  useJoinGame: () => ({ joinGame: mockJoinGame, isLoading: mockBusy, isWaiting: mockBusy, error: null }),
}));
jest.mock('../app/context/GameSessionContext', () => ({
  useGameSession: () => ({ soundEnabled: true, setSoundEnabled: jest.fn(), beginJoin: jest.fn(), completeJoin: jest.fn() }),
}));
jest.mock('../ui/components/homepage/navbar_with_connect_wallet', () => () => null);
jest.mock('../app/components/GameHUD', () => () => null);
jest.mock('../app/components/choose_game_card', () => ({ title, blurred }) => <div data-testid={`card-${title}`} data-blurred={String(blurred)} />);
jest.mock('../app/utils/gameAvailability', () => ({ LOGIC_ENABLED: true, canPlayStrength: ({ account }) => Boolean(account) }));

test('shows waiting for opponent rather than signing while matchmaking is loading', async () => {
  mockBusy = false;
  const { container, rerender } = render(<GamesPageClient />);
  expect(screen.queryByText('Waiting for opponent…')).not.toBeInTheDocument();
  await act(async () => { fireEvent.click(container.querySelector('[data-game="strength"]')); });
  expect(mockJoinGame).toHaveBeenCalledWith('strength');
  mockBusy = true;
  rerender(<GamesPageClient />);

  expect(screen.getByText('Waiting for opponent…')).toBeInTheDocument();
  expect(screen.queryByText('Signing in…')).not.toBeInTheDocument();
  expect(screen.getByTitle('Waiting for opponent…')).toHaveAttribute('aria-busy', 'true');
});

test('Logic is parked (LOGIC_ENABLED) and cards reflect availability', () => {
  render(<GamesPageClient />);
  expect(screen.getByTestId('card-Logic')).toBeInTheDocument();
});

test('Strength is enabled with a connected wallet while Multiplayer stays disabled', () => {
  render(<GamesPageClient />);
  expect(screen.getByTestId('card-Strength')).not.toHaveAttribute('data-blurred', 'true');
  expect(screen.getByTestId('card-Multiplayer')).toHaveAttribute('data-blurred', 'true');
});
