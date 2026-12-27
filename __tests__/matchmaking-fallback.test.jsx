import { renderHook, act, waitFor } from '@testing-library/react';
import { createConsumer } from '@rails/actioncable';

process.env.NEXT_PUBLIC_GAME_API_URL = 'http://api.test';

const ACCOUNT = '0x' + 'a'.repeat(40);
const SESSION_ID = 'session-1';
let mockWallet;
jest.mock('../app/context/WalletContext', () => ({ useWallet: () => mockWallet }));
jest.mock('../app/components/LanguageContext', () => ({ useTranslations: () => ({ t: k => k }) }));
jest.mock('@rails/actioncable', () => ({ createConsumer: jest.fn() }));

const { useJoinGame } = require('../app/hooks/useJoinGame');
const { setSimulation } = require('../app/utils/simulation');

const json = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });
const gameGets = () => global.fetch.mock.calls.filter(([url]) => String(url).includes(`/api/v1/game_sessions/${SESSION_ID}`));

let handlers;
let consumer;
beforeEach(() => {
  localStorage.clear();
  mockWallet = { account: ACCOUNT, provider: null, chainId: 137 };
  global.fetch = jest.fn();
  handlers = null;
  consumer = {
    disconnect: jest.fn(),
    addSubProtocol: jest.fn(),
    subscriptions: { create: jest.fn((_id, h) => { handlers = h; return { unsubscribe: jest.fn() }; }) },
  };
  createConsumer.mockReturnValue(consumer);
  setSimulation(true);
});
afterEach(() => setSimulation(false));

// Simulated sign-in, then matchmaking returns "waiting" with a session id.
function queueJoin(...gameResponses) {
  global.fetch
    .mockResolvedValueOnce(json({ token: 'sim-token' }))
    .mockResolvedValueOnce(json({ session_id: SESSION_ID, matchmaking_token: 'queue-token', status: 'waiting', matched: false }));
  gameResponses.forEach((r) => global.fetch.mockResolvedValueOnce(r));
}

// The promise is wrapped so awaiting this closes act() without waiting for the
// match; an act() scope left open overlaps waitFor() and React warns.
async function startJoin(result) {
  let join;
  await act(async () => { join = result.current.joinGame(); });
  return { join };
}

test('a healthy subscription resolves on matched and never polls the session', async () => {
  queueJoin();
  const { result } = renderHook(() => useJoinGame());
  let out;
  const join = (await startJoin(result)).join.then((v) => { out = v; });
  await waitFor(() => expect(consumer.subscriptions.create).toHaveBeenCalled());
  act(() => {
    handlers.connected();
    handlers.received({ type: 'matched', session_id: SESSION_ID, vs_cpu: false });
  });
  await act(async () => { await join; });
  expect(out).toMatchObject({ token: 'sim-token', matched: true, match: { session_id: SESSION_ID, matched: true } });
  expect(gameGets()).toHaveLength(0);
  expect(consumer.addSubProtocol).toHaveBeenCalledWith('auth.sim-token');
  expect(consumer.disconnect).toHaveBeenCalled();
});

test('a rejected subscription falls back to polling until the session is active', async () => {
  queueJoin(
    json({ id: SESSION_ID, status: 'waiting', is_vs_cpu: false }),
    json({ id: SESSION_ID, status: 'active', is_vs_cpu: false, player2: '0xb' }),
  );
  const { result } = renderHook(() => useJoinGame());
  let out;
  const join = (await startJoin(result)).join.then((v) => { out = v; });
  await waitFor(() => expect(consumer.subscriptions.create).toHaveBeenCalled());
  act(() => handlers.rejected());
  await act(async () => { await join; });
  expect(out.match).toEqual({ session_id: SESSION_ID, vs_cpu: false, matched: true });
  expect(gameGets()).toHaveLength(2);
  expect(consumer.disconnect).toHaveBeenCalled();
});

test('polling stops with the opponent-timeout error when the session expires', async () => {
  queueJoin(json({ id: SESSION_ID, status: 'expired' }));
  const { result } = renderHook(() => useJoinGame());
  const { join } = await startJoin(result);
  await waitFor(() => expect(consumer.subscriptions.create).toHaveBeenCalled());
  let error;
  await act(async () => {
    handlers.rejected();
    error = await join.catch((e) => e);
  });
  expect(error).toBeInstanceOf(Error);
  expect(error.message).toBe('game.errors.opponentTimeout');
  expect(gameGets()).toHaveLength(1);
});
