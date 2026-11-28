import { createConsumer } from '@rails/actioncable';
import { withSimulationParam } from './gameApi';

export const DEFAULT_MATCH_TIMEOUT_MS = 90000;
/** Without a subscription confirmation in this window, Cable counts as unavailable. */
export const CABLE_CONFIRM_TIMEOUT_MS = 5000;
/** `error.code` on errors that tell the caller to fall back to polling. */
export const CABLE_UNAVAILABLE = 'CABLE_UNAVAILABLE';

/** Wait for an opponent; override with NEXT_PUBLIC_MATCHMAKING_TIMEOUT_MS (tests). */
export function getMatchTimeoutMs() {
  const value = Number(process.env.NEXT_PUBLIC_MATCHMAKING_TIMEOUT_MS);
  return Number.isFinite(value) && value > 0 ? value : DEFAULT_MATCH_TIMEOUT_MS;
}

export function getCableUrl(apiUrl) {
  const url = new URL('/cable', apiUrl);
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  return url.href;
}

function cableUnavailable(message) {
  const error = new Error(message);
  error.code = CABLE_UNAVAILABLE;
  return error;
}

/**
 * Subscribes to MatchmakingChannel and resolves with the `matched` payload.
 *
 * `authToken` (the player's bearer token) is sent in an `auth.<token>`
 * subprotocol so it stays out of the URL and proxy access logs.
 *
 * Rejects with `code === CABLE_UNAVAILABLE` when the caller should poll
 * instead: subscription rejected, connection dropped, or no confirmation
 * within CABLE_CONFIRM_TIMEOUT_MS. Timeout, expiry and cancel reject with
 * plain errors.
 */
export function waitForCableMatch({
  apiUrl, token, authToken, signal, timeoutMessage, failureMessage,
  confirmTimeoutMs = CABLE_CONFIRM_TIMEOUT_MS,
}) {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new Error('Matchmaking cancelled'));
      return;
    }
    let consumer;
    let subscription;
    let settled = false;
    let confirmTimer;
    const finish = (error, match) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      clearTimeout(confirmTimer);
      signal.removeEventListener('abort', cancel);
      try {
        subscription?.unsubscribe();
      } finally {
        consumer?.disconnect();
      }
      if (error) reject(error);
      else resolve(match);
    };
    const cancel = () => finish(new Error('Matchmaking cancelled'));
    const timer = setTimeout(() => finish(new Error(timeoutMessage)), getMatchTimeoutMs());
    signal.addEventListener('abort', cancel, { once: true });
    try {
      consumer = createConsumer(withSimulationParam(process.env.NEXT_PUBLIC_GAME_CABLE_URL || getCableUrl(apiUrl)));
      if (authToken) consumer.addSubProtocol(`auth.${authToken}`);
      subscription = consumer.subscriptions.create({ channel: 'MatchmakingChannel', token }, {
        connected() {
          clearTimeout(confirmTimer);
        },
        received(data) {
          if (data?.type === 'matched' && data.session_id) {
            finish(null, { ...data, matched: true });
          } else if (data?.type === 'expired' || data?.type === 'cancelled') {
            finish(new Error(timeoutMessage));
          }
          // Anything else, and any message after settling, is ignored.
        },
        rejected() { finish(cableUnavailable(failureMessage)); },
        disconnected() { finish(cableUnavailable(failureMessage)); },
      });
      confirmTimer = setTimeout(() => finish(cableUnavailable(failureMessage)), confirmTimeoutMs);
    } catch (error) {
      finish(cableUnavailable(error?.message || failureMessage));
    }
  });
}
