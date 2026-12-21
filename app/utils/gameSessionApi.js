// Game-session calls for the Strength game. Shapes follow the backend's
// docs/GAME_API.md (cpigs-news-bot); keep every backend-shape assumption here.
import { createConsumer } from '@rails/actioncable';
import { GAME_API_BASE, fetchGameApi, readJson, withSimulationParam } from './gameApi';
import { getCableUrl } from './matchmaking';

const authHeaders = (token) => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${token}` });

/** GET /api/v1/game_sessions/:id → session JSON (status, opponent_cards, result, deadlines). */
export async function fetchGameSession(sessionId, token, { signal } = {}) {
  const res = await fetchGameApi(`/api/v1/game_sessions/${sessionId}`, { headers: authHeaders(token), signal });
  if (!res.ok) throw new Error('Could not load the game.');
  return readJson(res, 'Could not load the game.');
}

/** POST /api/v1/game_sessions/:id/moves. Resolves to the response body. */
export async function submitMove(sessionId, token, moveType, payload) {
  const res = await fetchGameApi(`/api/v1/game_sessions/${sessionId}/moves`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ move_type: moveType, payload }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'Your move was rejected.');
  return data;
}

/** `select_cards`: 3 cards face down; the array order is the layout the opponent picks from. */
export const submitSquad = (sessionId, token, cards) => {
  if (cards.some((c) => c.tokenId === null || c.tokenId === undefined)) {
    return Promise.reject(new Error('A selected card has no token id.'));
  }
  return submitMove(sessionId, token, 'select_cards', { cards: cards.map((c) => ({ token_id: String(c.tokenId) })) });
};

/** `guess_card`: pick the opponent's card by position (0, 1 or 2). */
export const submitPick = (sessionId, token, index) => submitMove(sessionId, token, 'guess_card', { index });

/**
 * Subscribes to GameSessionChannel; `onEvent` gets every broadcast. Returns an
 * unsubscribe function. Cable is only a nudge — callers also poll, so a failed
 * subscription is not fatal.
 */
export function subscribeGameSession(sessionId, token, onEvent) {
  let consumer;
  try {
    consumer = createConsumer(withSimulationParam(process.env.NEXT_PUBLIC_GAME_CABLE_URL || getCableUrl(GAME_API_BASE)));
    if (token) consumer.addSubProtocol(`auth.${token}`);
    const subscription = consumer.subscriptions.create({ channel: 'GameSessionChannel', session_id: sessionId }, {
      received: (data) => onEvent(data),
    });
    return () => {
      try { subscription.unsubscribe(); } finally { consumer.disconnect(); }
    };
  } catch {
    consumer?.disconnect();
    return () => {};
  }
}
