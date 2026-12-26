import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import BurnPageClient from '../app/burn/BurnPageClient';

jest.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams('burn=berardo') }));
jest.mock('next/image', () => (props) => <img alt={props.alt} src={props.src} />);
jest.mock('../ui/components/homepage/navbar_with_connect_wallet', () => () => null);
jest.mock('../app/components/LanguageContext', () => ({ useTranslations: () => ({ t: (k) => k }) }));

const mockBurnNft = jest.fn();
const mockRefreshBurned = jest.fn();
let mockWallet;
jest.mock('../app/context/WalletContext', () => ({ useWallet: () => mockWallet }));

const mockRefreshNfts = jest.fn();
let mockNfts;
jest.mock('../app/hooks/useWalletNFTs', () => ({
  useWalletNFTs: () => ({ nfts: mockNfts, isLoading: false, error: null, refresh: mockRefreshNfts }),
}));

jest.mock('../app/utils/gameApi', () => ({
  fetchCharities: jest.fn(() => Promise.resolve({ charities: [
    { id: 1, name: 'Refood' },
    { id: 2, name: 'SOS Animal', highlighted: true },
  ] })),
}));

beforeEach(() => {
  localStorage.clear();
  jest.clearAllMocks();
  mockNfts = [
    { tokenId: '10', burnPower: 9, image: '/a.png' },
    { tokenId: '11', burnPower: 1, image: '/b.png' },
    { tokenId: '12', burnPower: 3, image: '/c.png' },
    { tokenId: '13', burnPower: 6, image: '/d.png' },
  ];
  mockWallet = {
    account: '0xMe', isSimulation: false, isConnecting: false, connectWallet: jest.fn(),
    isPolygonNetwork: () => true, switchToPolygon: jest.fn(),
    burnNft: mockBurnNft, burnedCount: 0, refreshBurnedCount: mockRefreshBurned,
  };
});

async function renderPage() {
  render(<BurnPageClient />);
  await screen.findByTestId('burn-charity-2');
}

test('explains both reasons and previews the power gain', async () => {
  await renderPage();
  expect(screen.getByText(/burnPage.causeTitle/)).toBeInTheDocument();
  expect(screen.getByText(/burnPage.powerTitle/)).toBeInTheDocument();
  expect(screen.getByTestId('burn-power-live')).toBeInTheDocument();
  expect(screen.getByTestId('burn-charity-2')).toHaveAttribute('aria-checked', 'true'); // featured preselected
  expect(screen.getByTestId('burn-review')).toBeDisabled();

  fireEvent.click(screen.getByTestId('burn-card-11'));
  expect(screen.getByTestId('burn-preview')).toBeInTheDocument();
  expect(screen.getByTestId('burn-review')).toBeEnabled();
});

test('burns the selected card after confirmation and records the charity locally', async () => {
  const wait = jest.fn(() => Promise.resolve({}));
  mockBurnNft.mockResolvedValue({ hash: '0xhash', wait });
  await renderPage();

  fireEvent.click(screen.getByTestId('burn-card-11'));
  fireEvent.click(screen.getByTestId('burn-review'));
  const confirm = screen.getByText(/burnPage.confirmButton/).closest('button');
  expect(confirm).toBeDisabled();
  fireEvent.click(screen.getByRole('checkbox'));
  await act(async () => { fireEvent.click(confirm); });

  await screen.findByTestId('burn-success');
  expect(mockBurnNft).toHaveBeenCalledWith('11');
  expect(wait).toHaveBeenCalled();
  expect(mockRefreshBurned).toHaveBeenCalled();
  expect(mockRefreshNfts).toHaveBeenCalled();
  const pending = JSON.parse(localStorage.getItem('cpigs-pending-burn-charities'));
  expect(pending['0xhash']).toMatchObject({ tokenId: '11', charityId: 2, account: '0xMe' });
});

test('shows a readable error when the wallet rejects', async () => {
  mockBurnNft.mockRejectedValue({ code: 'ACTION_REJECTED' });
  await renderPage();
  fireEvent.click(screen.getByTestId('burn-card-11'));
  fireEvent.click(screen.getByTestId('burn-review'));
  fireEvent.click(screen.getByRole('checkbox'));
  await act(async () => { fireEvent.click(screen.getByText(/burnPage.confirmButton/).closest('button')); });
  expect(await screen.findByText('burnPage.errors.rejected')).toBeInTheDocument();
});

test('blocks burning the last card', async () => {
  mockNfts = [{ tokenId: '10', burnPower: 9, image: '/a.png' }];
  await renderPage();
  fireEvent.click(screen.getByTestId('burn-card-10'));
  expect(screen.getByText('burnPage.lastCardWarning')).toBeInTheDocument();
  expect(screen.getByTestId('burn-review')).toBeDisabled();
});

test('simulation mode disables burning', async () => {
  mockWallet.isSimulation = true;
  render(<BurnPageClient />);
  await waitFor(() => expect(screen.getByText('burnPage.simulation')).toBeInTheDocument());
  expect(screen.queryByTestId('burn-review')).not.toBeInTheDocument();
});
