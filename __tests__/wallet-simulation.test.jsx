import { render, waitFor, act } from '@testing-library/react';
import { WalletProvider, useWallet } from '../app/context/WalletContext';
import { setSimulation } from '../app/utils/simulation';

jest.mock('ethers', () => ({ BrowserProvider: jest.fn(), Contract: jest.fn(), formatUnits: jest.fn() }));

const mockFetchSimulatedToken = jest.fn();
jest.mock('../app/utils/gameApi', () => ({ fetchSimulatedToken: (...args) => mockFetchSimulatedToken(...args) }));

const ADDR = '0x' + 'b'.repeat(40);
let ctx;
const Probe = () => { ctx = useWallet(); return <div data-testid="acc">{ctx.account}</div>; };
const mount = () => render(<WalletProvider><Probe /></WalletProvider>);

beforeEach(() => {
  localStorage.clear(); sessionStorage.clear();
  delete window.ethereum;
  setSimulation(true);
  mockFetchSimulatedToken.mockReset().mockResolvedValue('token');
});
afterEach(() => setSimulation(false));

test('connects a typed address without window.ethereum and persists it', async () => {
  const { getByTestId } = mount();
  let ok;
  await act(async () => { ok = await ctx.connectWallet(ADDR); });
  expect(ok).toBe(true);
  expect(getByTestId('acc')).toHaveTextContent(ADDR);
  expect(ctx.provider).toBeNull();
  expect(ctx.isPolygonNetwork()).toBe(true);
  expect(localStorage.getItem('sim-wallet')).toBe(ADDR);
});

test('rejects invalid addresses and ignores click events', async () => {
  mount();
  await act(async () => { expect(await ctx.connectWallet('nope')).toBe(false); });
  window.prompt = jest.fn(() => '');
  await act(async () => { expect(await ctx.connectWallet({ type: 'click' })).toBe(false); });
  expect(ctx.account).toBeNull();
});

test('restores the saved address on mount and clears it on disconnect', async () => {
  localStorage.setItem('sim-wallet', ADDR);
  const { getByTestId } = mount();
  await waitFor(() => expect(getByTestId('acc')).toHaveTextContent(ADDR));
  await act(async () => { await ctx.disconnectWallet(); });
  expect(ctx.account).toBeNull();
  expect(localStorage.getItem('sim-wallet')).toBeNull();
});

test('switching mode drops the simulated account', async () => {
  const { getByTestId } = mount();
  await act(async () => { await ctx.connectWallet(ADDR); });
  expect(getByTestId('acc')).toHaveTextContent(ADDR);
  act(() => setSimulation(false));
  await waitFor(() => expect(ctx.account).toBeNull());
  expect(ctx.provider).toBeNull();
});

test('suggests a valid, different wallet each time and prepares its cards', async () => {
  const suggestions = [];
  window.prompt = jest.fn((_, suggestion) => { suggestions.push(suggestion); return suggestion; });
  const { getByTestId } = mount();
  await act(async () => { expect(await ctx.connectWallet({ type: 'click' })).toBe(true); });
  expect(suggestions[0]).toMatch(/^0x[0-9a-f]{40}$/);
  expect(getByTestId('acc')).toHaveTextContent(suggestions[0]);
  expect(mockFetchSimulatedToken).toHaveBeenCalledWith(suggestions[0]);

  await act(async () => { await ctx.disconnectWallet(); });
  await act(async () => { await ctx.connectWallet(); });
  expect(suggestions[1]).not.toBe(suggestions[0]);
});

test('still connects when the service is down, but not when the server refuses test mode', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  mockFetchSimulatedToken.mockRejectedValueOnce(new Error('down'));
  mount();
  await act(async () => { expect(await ctx.connectWallet(ADDR)).toBe(true); });
  await act(async () => { await ctx.disconnectWallet(); });

  mockFetchSimulatedToken.mockImplementationOnce(async () => { setSimulation(false); throw new Error('refused'); });
  await act(async () => { expect(await ctx.connectWallet(ADDR)).toBe(false); });
  expect(ctx.account).toBeNull();
  console.error.mockRestore();
});
